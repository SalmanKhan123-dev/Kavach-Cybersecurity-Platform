import sys
import json
import re
import random
from collections import OrderedDict
from pathlib import Path

# Ensure UTF-8 output on Windows consoles
if sys.stdout:
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass

PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from ML.inference import KavachAIInferenceEngine

DATASET_PATH = PROJECT_ROOT / "dataset" / "unified_cyber_dataset.json"
LEGACY_DATASET_PATH = PROJECT_ROOT / "dataset" / "cybersecurity.json"
MAX_SESSIONS = 500


class CyberBotAI:
    """
    Kavach-CyberBot Master Controller.
    Combines the ~1.34M Parameter Deep Learning Neural Core (KavachNet1M),
    Kavach's 11-category bilingual assessment engine (110 questions),
    and real-time phishing & panic inspection.
    """

    def __init__(self):
        self.engine = KavachAIInferenceEngine()
        self.dataset_path = DATASET_PATH if DATASET_PATH.exists() else LEGACY_DATASET_PATH
        self.intents = {}
        self.patterns = []
        self.quiz_questions = []
        self.kavach_assessments = []
        self.telemetry_stats = {}
        self.sessions = OrderedDict()
        self.load_data()

    def load_data(self):
        if self.dataset_path.exists():
            with open(self.dataset_path, "r", encoding="utf-8") as f:
                data = json.load(f)

            self.kavach_assessments = data.get("kavach_assessments", [])
            self.telemetry_stats = data.get("telemetry_stats", {})
            for item in data.get("intents", []):
                tag = item["tag"]
                self.intents[tag] = item
                for p in item.get("patterns_en", item.get("patterns", [])):
                    self.patterns.append(p)
                for p in item.get("patterns_hi", []):
                    self.patterns.append(p)

            for cat in self.kavach_assessments:
                cat_id = cat.get("id", "")
                cat_name = cat["name"]["en"]
                for q in cat.get("questions", []):
                    opts_dict = {chr(65 + i): opt for i, opt in enumerate(q["options"]["en"])}
                    opts_hi_dict = {chr(65 + i): opt for i, opt in enumerate(q["options"]["hi"])}
                    correct_letter = chr(65 + q["answer"])
                    self.quiz_questions.append(
                        {
                            "category_id": cat_id,
                            "category": cat_name,
                            "scenario": q["question"]["en"],
                            "scenario_hi": q["question"]["hi"],
                            "options": opts_dict,
                            "options_hi": opts_hi_dict,
                            "answer": correct_letter,
                            "explanation": q["explanation"]["en"],
                            "explanation_hi": q["explanation"]["hi"],
                        }
                    )

        if not self.quiz_questions and LEGACY_DATASET_PATH.exists():
            with open(LEGACY_DATASET_PATH, "r", encoding="utf-8") as f:
                data = json.load(f)
                self.quiz_questions = data.get("quiz_questions", [])

        print(
            f"CyberBot AI Loaded: {len(self.intents)} intents, {len(self.patterns)} patterns, {len(self.quiz_questions)} quiz questions."
        )

    def get_session(self, session_id):
        if session_id in self.sessions:
            self.sessions.move_to_end(session_id)
            return self.sessions[session_id]

        if len(self.sessions) >= MAX_SESSIONS:
            self.sessions.popitem(last=False)

        self.sessions[session_id] = {
            "quiz_idx": 0,
            "quiz_indices": [],
            "quiz_active": False,
            "quiz_score": 0,
            "quiz_total": 0,
            "language": "en",
        }
        return self.sessions[session_id]

    def reset_session(self, session_id):
        if session_id in self.sessions:
            del self.sessions[session_id]

    def analyze_phishing_message(self, text, language="en"):
        return self.engine.analyze_phishing(text, language=language)

    def _select_quiz_indices(self, topic_hint=""):
        all_indices = list(range(len(self.quiz_questions)))
        if topic_hint:
            hint_lower = topic_hint.lower()
            matched = [
                idx
                for idx, q in enumerate(self.quiz_questions)
                if hint_lower in q.get("category", "").lower()
                or hint_lower in q.get("category_id", "").lower()
            ]
            if matched:
                all_indices = matched

        count = min(len(all_indices), 5)
        return random.sample(all_indices, count)

    def handle_quiz_with_meta(self, session, user_answer=None, language="en", topic_hint=""):
        is_hi = language == "hi" or session.get("language") == "hi"

        if not session["quiz_active"]:
            indices = self._select_quiz_indices(topic_hint)
            session["quiz_active"] = True
            session["quiz_idx"] = 0
            session["quiz_indices"] = indices
            session["quiz_score"] = 0
            session["quiz_total"] = len(indices)
            session["language"] = "hi" if is_hi else "en"

            first_q = self.quiz_questions[indices[0]]
            scenario = first_q.get("scenario_hi" if is_hi else "scenario", first_q.get("scenario", ""))
            opts_map = first_q.get("options_hi" if is_hi else "options", first_q.get("options", {}))
            opts = "\n".join([f"- **{k})** {v}" for k, v in opts_map.items()])

            intro = (
                "### 🎯 कवच साइबर सुरक्षा क्विज़ (Kavach Cyber Quiz)\n\n"
                f"**श्रेणी / Category**: `{first_q.get('category', 'Cybersecurity')}`\n\n"
                f"**परिदृश्य (Scenario 1/{session['quiz_total']})**:\n{scenario}\n\n"
                f"{opts}\n\n"
                "*👉 कृपया सही विकल्प के लिए **A**, **B**, **C**, या **D** लिखकर जवाब दें।*"
                if is_hi
                else "### 🎯 Kavach Interactive Cybersecurity Quiz\n\n"
                f"**Domain**: `{first_q.get('category', 'Cybersecurity')}`\n\n"
                f"**Scenario 1/{session['quiz_total']}**:\n{scenario}\n\n"
                f"{opts}\n\n"
                "*👉 Reply with **A**, **B**, **C**, or **D**.*"
            )
            return {
                "response": intro,
                "quiz": {
                    "active": True,
                    "question_index": 1,
                    "total": session["quiz_total"],
                    "options": list(opts_map.keys()),
                },
            }

        indices = session.get("quiz_indices") or list(range(len(self.quiz_questions)))
        current_pos = session["quiz_idx"]
        eval_message = ""

        if user_answer and current_pos < len(indices):
            prev_q = self.quiz_questions[indices[current_pos]]
            correct_ans = prev_q["answer"].strip().upper()
            user_ans_clean = user_answer.strip().upper()
            explanation = prev_q.get("explanation_hi" if is_hi else "explanation", prev_q.get("explanation", ""))

            if user_ans_clean == correct_ans:
                session["quiz_score"] += 1
                eval_message = (
                    f"✅ **सही उत्तर! (Option {correct_ans})**\n\n{explanation}\n\n---\n\n"
                    if is_hi
                    else f"✅ **Correct! (Option {correct_ans})**\n\n{explanation}\n\n---\n\n"
                )
            else:
                eval_message = (
                    f"❌ **गलत उत्तर। सही विकल्प था: {correct_ans}**\n\n{explanation}\n\n---\n\n"
                    if is_hi
                    else f"❌ **Incorrect. The correct answer was {correct_ans}**\n\n{explanation}\n\n---\n\n"
                )

            current_pos += 1
            session["quiz_idx"] = current_pos

        if current_pos >= session["quiz_total"]:
            session["quiz_active"] = False
            score = session["quiz_score"]
            total = max(session["quiz_total"], 1)
            pct = int((score / total) * 100)
            badge = (
                "Cyber Guardian (उत्कृष्ट)"
                if pct >= 80
                else ("Security Aware (अच्छा)" if pct >= 60 else "Needs Practice (सुधार आवश्यक)")
            )

            text = (
                f"{eval_message}"
                f"### 🏆 क्विज़ पूर्ण! (Quiz Complete)\n\n"
                f"**अंक (Score)**: **{score}/{total}** ({pct}%)\n"
                f"**स्तर (Rating)**: `{badge}`\n\n"
                f"{'शानदार प्रदर्शन! आपने आधुनिक साइबर खतरों से निपटने की बेहतरीन समझ दिखाई है।' if pct >= 80 else 'अच्छा प्रयास! उपरोक्त सुरक्षा नियमों का अभ्यास करें ताकि ऑनलाइन धोखेबाज़ी से सुरक्षित रह सकें।'}\n\n"
                f"*दोबारा अभ्यास के लिए 'quiz' लिखें, या कोई भी साइबर सवाल पूछें!*"
                if is_hi
                else f"{eval_message}"
                f"### 🏆 Quiz Complete!\n\n"
                f"**Your Final Score**: **{score}/{total}** ({pct}%)\n"
                f"**Awareness Rating**: `{badge}`\n\n"
                f"{'Outstanding performance! You demonstrated sharp instincts against modern cyber threats.' if pct >= 80 else 'Good effort! Review the lessons above to sharpen your threat detection instincts.'}\n\n"
                f"*Type 'quiz' to test another topic, or ask any cybersecurity question!*"
            )
            return {
                "response": text,
                "quiz": {"active": False, "score": score, "total": total},
            }

        q = self.quiz_questions[indices[current_pos]]
        scenario = q.get("scenario_hi" if is_hi else "scenario", q.get("scenario", ""))
        opts_map = q.get("options_hi" if is_hi else "options", q.get("options", {}))
        opts = "\n".join([f"- **{k})** {v}" for k, v in opts_map.items()])

        next_text = (
            f"{eval_message}"
            f"### 🎯 प्रश्न {current_pos + 1}/{session['quiz_total']} ({q.get('category', 'Security')})\n\n"
            f"**परिदृश्य (Scenario)**: {scenario}\n\n"
            f"{opts}\n\n"
            f"*👉 कृपया सही विकल्प के लिए **A**, **B**, **C**, या **D** लिखकर जवाब दें।*"
            if is_hi
            else f"{eval_message}"
            f"### 🎯 Scenario {current_pos + 1}/{session['quiz_total']} ({q.get('category', 'Security')})\n\n"
            f"**Scenario**: {scenario}\n\n"
            f"{opts}\n\n"
            f"*👉 Reply with **A**, **B**, **C**, or **D**.*"
        )
        return {
            "response": next_text,
            "quiz": {
                "active": True,
                "question_index": current_pos + 1,
                "total": session["quiz_total"],
                "options": list(opts_map.keys()),
            },
        }

    def handle_quiz(self, session, user_answer=None, language="en"):
        return self.handle_quiz_with_meta(session, user_answer=user_answer, language=language)["response"]

    def respond(self, message, session_id="default", language=None):
        return self.respond_with_meta(message, session_id=session_id, language=language)["response"]

    def respond_with_meta(self, message, session_id="default", language=None):
        if not isinstance(message, str) or not message.strip():
            return {
                "response": "Please type a cybersecurity question, paste a suspicious email to analyze, or type **'quiz'** to test your knowledge!",
                "meta": {"intent": None, "confidence": 0.0, "is_emergency": False, "quiz": {"active": False}},
            }

        clean_msg = message.strip()
        session = self.get_session(session_id)
        if language:
            session["language"] = language

        is_hi = language == "hi" or bool(re.search(r"[\u0900-\u097F]", clean_msg))

        # Active quiz answer
        if session["quiz_active"] and clean_msg.upper() in ["A", "B", "C", "D"]:
            quiz_res = self.handle_quiz_with_meta(
                session, clean_msg, language="hi" if is_hi else "en"
            )
            return {
                "response": quiz_res["response"],
                "meta": {"intent": "quiz_request", "confidence": 1.0, "is_emergency": False, "quiz": quiz_res["quiz"]},
            }

        # Quiz trigger (supports optional topic like 'quiz phishing' or 'quiz upi')
        quiz_match = re.search(
            r"\b(quiz|quizz|test me|cyber test|start quiz|take quiz|क्विज़|परीक्षा)\b(?:\s+([a-zA-Z0-9_-]+))?",
            clean_msg.lower(),
        )
        if quiz_match:
            topic_hint = quiz_match.group(2) or ""
            session["quiz_active"] = False
            quiz_res = self.handle_quiz_with_meta(
                session, language="hi" if is_hi else "en", topic_hint=topic_hint
            )
            return {
                "response": quiz_res["response"],
                "meta": {"intent": "quiz_request", "confidence": 1.0, "is_emergency": False, "quiz": quiz_res["quiz"]},
            }

        # Direct phishing inspection trigger
        if any(
            trigger in clean_msg.lower()
            for trigger in ["analyze this", "check this email", "is this email phishing", "inspect this", "check this message"]
        ):
            clean_sub = re.sub(
                r"(?i)^(analyze this|check this email|is this email phishing|inspect this|check this message)[:\s]*",
                "",
                clean_msg,
            ).strip()
            if len(clean_sub) > 10:
                report = self.analyze_phishing_message(clean_sub, language="hi" if is_hi else "en")
                red_flags_list = (
                    "\n".join([f"- ⚠️ {f}" for f in report["red_flags"]])
                    if report["red_flags"]
                    else "- No explicit red flags detected."
                )
                resp_text = (
                    f"### 🛡️ Phishing Inspection Report\n\n"
                    f"**Risk Score**: **{report['score']}/100** (`{report['risk_level']}`)\n\n"
                    f"**Verdict**: {report['verdict']}\n\n"
                    f"#### 🚩 Detected Indicators:\n{red_flags_list}\n\n"
                    f"> 💡 *Always navigate to services directly via verified apps or official domains.*"
                )
                return {
                    "response": resp_text,
                    "meta": {
                        "intent": "phishing_analyzer_trigger",
                        "confidence": 1.0,
                        "risk_score": round(report["score"] / 100.0, 2),
                        "is_emergency": False,
                        "quiz": {"active": False},
                    },
                }

        # Neural inference
        pred = self.engine.predict_with_meta(
            clean_msg, session_id=session_id, user_lang="hi" if is_hi else "en"
        )
        pred["meta"]["quiz"] = {"active": False}
        return pred


Model = CyberBotAI()
