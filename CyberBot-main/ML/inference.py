import re
import json
from urllib.parse import urlparse
from pathlib import Path
import torch
import torch.nn.functional as F
from ML.tokenizer import BilingualSubwordTokenizer
from ML.model import KavachNet1M

BASE_DIR = Path(__file__).resolve().parent
WEIGHTS_DIR = BASE_DIR / "weights"
DATASET_DIR = BASE_DIR.parent / "dataset"

RISKY_TLDS = {"xyz", "top", "tk", "ml", "ga", "cf", "gq", "zip", "mov", "click", "work"}
BRAND_LOOKALIKES = [
    ("paypal", re.compile(r"paypa[1l]|paypai|payp4l", re.I)),
    ("sbi", re.compile(r"\bsb[1i][-.]?(online|kyc|bank|alert|verify)", re.I)),
    ("hdfc", re.compile(r"\bhdfc[-.]?(kyc|verify|update|login)", re.I)),
    ("icici", re.compile(r"\bicic[1i][-.]?(kyc|verify|update)", re.I)),
    ("amazon", re.compile(r"amaz[0o]n[-.]?(pay|verify|prize|support)", re.I)),
    ("microsoft", re.compile(r"micros[0o]ft|m1crosoft|mlcrosoft", re.I)),
    ("google", re.compile(r"g[0o]{2}gle[-.]?(verify|security|prize)", re.I)),
    ("indiapost", re.compile(r"indiapost[-.]?(parcel|fee|delivery|track)", re.I)),
]


class KavachAIInferenceEngine:
    """
    Production-grade inference engine using the ~1.34M Parameter KavachNet1M model.
    Sub-15ms local CPU inference with:
      - Typo-robust bilingual cyber tokenization
      - Vectorized Semantic Cosine Similarity Verification
      - Low-confidence clarification fallback
      - Emergency Triage filter & URL/Domain phishing forensics
    """

    def __init__(self):
        self.device = torch.device("cpu")
        self.tokenizer = None
        self.model = None
        self.tag_to_id = {}
        self.id_to_tag = {}
        self.intents = {}
        self.canonical_embeddings = {}
        self.emb_matrix = None
        self.emb_tag_ids = []
        self.kavach_assessments = []
        self.telemetry_stats = {}
        self.sessions = {}
        self.loaded = False
        self.load()

    def load(self):
        vocab_path = WEIGHTS_DIR / "vocab.json"
        weights_path = WEIGHTS_DIR / "kavach_net_1m.pt"
        tag_map_path = WEIGHTS_DIR / "tag_map.json"
        dataset_path = DATASET_DIR / "unified_cyber_dataset.json"
        emb_path = WEIGHTS_DIR / "embeddings.json"

        if not (vocab_path.exists() and weights_path.exists() and tag_map_path.exists()):
            print("Model weights not yet generated. Waiting for training to complete.")
            return

        self.tokenizer = BilingualSubwordTokenizer.load(vocab_path)
        with open(tag_map_path, "r", encoding="utf-8") as f:
            tag_data = json.load(f)
            self.tag_to_id = tag_data["tag_to_id"]
            self.id_to_tag = {int(k): v for k, v in tag_data["id_to_tag"].items()}

        with open(dataset_path, "r", encoding="utf-8") as f:
            data = json.load(f)
            self.kavach_assessments = data.get("kavach_assessments", [])
            self.telemetry_stats = data.get("telemetry_stats", {})
            for item in data.get("intents", []):
                self.intents[item["tag"]] = item

        if emb_path.exists():
            with open(emb_path, "r", encoding="utf-8") as f:
                self.canonical_embeddings = json.load(f)

            vectors = []
            tag_ids = []
            for tag_id_str, items in self.canonical_embeddings.items():
                tid = int(tag_id_str)
                for item in items:
                    vectors.append(item["vector"])
                    tag_ids.append(tid)

            if vectors:
                mat = torch.tensor(vectors, dtype=torch.float32)
                self.emb_matrix = F.normalize(mat, p=2, dim=-1)
                self.emb_tag_ids = tag_ids

        num_classes = len(self.id_to_tag)
        vocab_size = getattr(self.tokenizer, "vocab_size", 4096)
        self.model = KavachNet1M(
            vocab_size=vocab_size, embed_dim=128, hidden_dim=128, num_classes=num_classes
        )
        self.model.load_state_dict(
            torch.load(weights_path, map_location=self.device, weights_only=True)
        )
        self.model.to(self.device)
        self.model.eval()
        self.loaded = True
        print(f"KavachAI 1M Parameter Model Loaded ({num_classes} classes). Ready for inference.")

    def check_emergency(self, text):
        """Detects ACTIVE security incidents requiring instant containment."""
        text_lower = text.lower().strip()

        educational_prefixes = [
            "what is", "what are", "what does", "define", "explain", "tell me about",
            "meaning of", "how to recognize", "how to identify", "signs of", "difference between",
            "क्या है", "किसे कहते हैं", "का अर्थ", "कैसे पहचानें",
        ]
        for ep in educational_prefixes:
            if ep in text_lower:
                return False

        panic_patterns = [
            r"\b(i clicked|clicked on|accidentally clicked|just clicked)\b.*\b(link|attachment|file|website)\b",
            r"\b(i entered|i typed|i shared|i gave)\b.*\b(password|credentials|code|otp|pin|cvv)\b",
            r"\b(i got hacked|got hacked|hacked my|am i hacked|i am hacked|compromised my)\b",
            r"\b(files are encrypted|ransom note appeared|computer is locked by ransomware)\b",
            r"\b(sent money to scammer|transferred money by mistake|money got deducted from upi)\b",
            r"(पैसे कट गए|खाता हैक हो गया|पासवर्ड बता दिया|लिंक खोल दिया|ओटीपी बता दिया)",
        ]
        for p in panic_patterns:
            if re.search(p, text_lower):
                return True
        return False

    def detect_language(self, text):
        if re.search(r"[\u0900-\u097F]", text):
            return "hi"
        return "en"

    def clean_bullet(self, item):
        return re.sub(r"^\d+[\.\)\-]\s*", "", item).strip()

    def find_best_semantic_intent(self, query_emb):
        """Vectorized cosine similarity lookup against canonical embeddings."""
        if self.emb_matrix is None or not self.emb_tag_ids:
            return None, 0.0

        query_vec = F.normalize(torch.tensor(query_emb, dtype=torch.float32), p=2, dim=0)
        sims = torch.matmul(self.emb_matrix, query_vec)
        best_idx = int(torch.argmax(sims).item())
        return self.emb_tag_ids[best_idx], float(sims[best_idx].item())

    def predict(self, text, session_id="default", user_lang=None):
        return self.predict_with_meta(text, session_id=session_id, user_lang=user_lang)["response"]

    def predict_with_meta(self, text, session_id="default", user_lang=None):
        if not self.loaded:
            self.load()
            if not self.loaded:
                return {
                    "response": "AI model is currently initializing. Please try again in a moment.",
                    "meta": {"intent": None, "confidence": 0.0, "is_emergency": False, "low_confidence": True},
                }

        lang = user_lang or self.detect_language(text)
        is_hi = lang == "hi"

        # 1. Emergency Incident Check
        if self.check_emergency(text):
            emergency_text = (
                "🚨 **आपातकालीन साइबर सुरक्षा चेतावनी: तुरंत कार्रवाई करें!**\n\n"
                "यदि आपने किसी संदिग्ध लिंक पर क्लिक किया है या पासवर्ड/OTP साझा कर दिया है:\n\n"
                "1. 🔌 **डिवाइस डिस्कनेक्ट करें**: तुरंत Wi-Fi बंद करें या मोबाइल डेटा बंद करें ताकि मैलवेयर नेटवर्क में न फैले।\n"
                "2. 🔑 **पासवर्ड बदलें**: किसी सुरक्षित और अलग डिवाइस से अपने खातों के पासवर्ड तुरंत बदलें।\n"
                "3. 🏦 **बैंक को सूचित करें**: यदि वित्तीय जानकारी साझा हुई है, तो तुरंत अपने बैंक को सूचित कर कार्ड/UPI ब्लॉक करवाएं।\n"
                "4. 🛡️ **1930 पर कॉल करें**: भारत सरकार के राष्ट्रीय साइबर अपराध पोर्टल (https://cybercrime.gov.in) पर तुरंत रिपोर्ट दर्ज करें।\n"
                "5. ❌ **कभी भी किसी अनचाहे कॉलर के कहने पर एनीडेस्क (AnyDesk) या क्विकसपोर्ट जैसा रिमोट ऐप डाउनलोड न करें।**"
                if is_hi
                else "🚨 **CRITICAL INCIDENT ALERT: IMMEDIATE CONTAINMENT REQUIRED!**\n\n"
                "If you entered credentials, shared an OTP, or clicked a suspicious link:\n\n"
                "1. 🔌 **ISOLATE IMMEDIATELY**: Unplug Ethernet or disconnect Wi-Fi and mobile data to halt malware transmission.\n"
                "2. 🔑 **RESET CREDENTIALS**: From a separate, trusted device, immediately change passwords and terminate other active sessions.\n"
                "3. 🏦 **FREEZE BANKING & CARDS**: If payment data or banking OTPs were compromised, notify your bank immediately to block transactions.\n"
                "4. 🛡️ **REPORT THE INCIDENT**: File an official report with your organization's IT Security/SOC or the national cybercrime portal (dial 1930 in India / https://cybercrime.gov.in).\n"
                "5. ⚠️ **PRESERVE EVIDENCE**: Do not delete the suspicious message, URL, or email header; security analysts need them to block the attacker."
            )
            return {
                "response": emergency_text,
                "meta": {
                    "intent": "incident_response_immediate",
                    "confidence": 1.0,
                    "semantic_score": 1.0,
                    "risk_score": 1.0,
                    "is_emergency": True,
                    "low_confidence": False,
                },
            }

        # 2. Tokenize & Run Neural Inference
        ids, mask = self.tokenizer.encode(text, max_length=64)
        input_ids = torch.tensor([ids], dtype=torch.long).to(self.device)
        attention_mask = torch.tensor([mask], dtype=torch.long).to(self.device)

        with torch.no_grad():
            outputs = self.model(input_ids, attention_mask)
            logits = outputs["logits"]
            risk_score = float(outputs["risk_score"].item())
            emb = outputs["embedding"].squeeze(0).tolist()

            probs = F.softmax(logits, dim=-1)
            confidence_t, pred_idx_t = probs.max(dim=-1)
            confidence = float(confidence_t.item())
            pred_tag = self.id_to_tag.get(int(pred_idx_t.item()), "bot_capabilities")

        # 3. Vectorized Semantic Cosine Verification
        sem_tag_id, sem_score = self.find_best_semantic_intent(emb)
        if sem_tag_id is not None and sem_score > 0.72:
            sem_tag = self.id_to_tag.get(sem_tag_id)
            if sem_tag and sem_tag != pred_tag:
                pred_tag = sem_tag

        # 4. Low-Confidence Fallback
        if confidence < 0.35 and sem_score < 0.65:
            fallback_msg = (
                "🤔 **मैं आपका प्रश्न पूरी तरह समझ नहीं पाया।** कृपया थोड़ा स्पष्ट लिखें या इनमें से किसी विषय के बारे में पूछें:\n\n"
                "- **फ़िशिंग ईमेल** (`फ़िशिंग क्या है?`)\n"
                "- **UPI व OTP सुरक्षा** (`UPI PIN सुरक्षा नियम`)\n"
                "- **पासवर्ड व MFA** (`पासकी और 2FA कैसे काम करते हैं?`)\n"
                "- **साइबर क्विज़** (`quiz` लिखें)"
                if is_hi
                else "🤔 **I'm not fully sure which cybersecurity topic you meant.** Try rephrasing or asking about one of these:\n\n"
                "- **Phishing & Spoofing** (`How do I spot a phishing email?`)\n"
                "- **UPI & OTP Fraud** (`What are the UPI PIN safety rules?`)\n"
                "- **Passwords & Passkeys** (`How do passkeys and MFA protect me?`)\n"
                "- **Interactive Quiz** (type `quiz`)"
            )
            return {
                "response": fallback_msg,
                "meta": {
                    "intent": pred_tag,
                    "confidence": round(confidence, 4),
                    "semantic_score": round(sem_score, 4),
                    "risk_score": round(risk_score, 4),
                    "is_emergency": False,
                    "low_confidence": True,
                },
            }

        # 5. Format Structured Bilingual Response
        intent_info = self.intents.get(pred_tag, {})

        summary = intent_info.get("summary_hi" if is_hi else "summary_en", "") or intent_info.get("summary_en", "")
        responses = intent_info.get("responses_hi" if is_hi else "responses_en", []) or intent_info.get("responses_en", [])
        actions = intent_info.get("action_steps_hi" if is_hi else "action_steps_en", []) or intent_info.get("action_steps_en", [])
        red_flags = intent_info.get("red_flags_hi" if is_hi else "red_flags", []) or intent_info.get("red_flags", [])
        pro_tip = intent_info.get("pro_tip_hi" if is_hi else "pro_tip_en", "") or intent_info.get("pro_tip_en", "")

        response_sections = []
        if summary:
            response_sections.append(summary)
        elif responses:
            response_sections.append(responses[0])

        if red_flags:
            flag_header = "#### 🚩 मुख्य खतरे और संकेत (Red Flags):" if is_hi else "#### 🚩 Common Red Flags & Warning Signs:"
            flag_lines = [flag_header] + [f"- ⚠️ {self.clean_bullet(f)}" for f in red_flags]
            response_sections.append("\n".join(flag_lines))

        if actions:
            act_header = "#### 🛡️ सुरक्षा उपाय व बचाव के नियम:" if is_hi else "#### 🛡️ Recommended Security Actions & Best Practices:"
            act_lines = [act_header] + [f"{idx}. {self.clean_bullet(act)}" for idx, act in enumerate(actions, 1)]
            response_sections.append("\n".join(act_lines))

        if pro_tip:
            tip_header = "💡 **कवच सुरक्षा सुझाव:**" if is_hi else "💡 **Kavach Security Pro-Tip:**"
            response_sections.append(f"> {tip_header} {pro_tip}")

        formatted = (
            "\n\n".join(response_sections)
            if response_sections
            else "Always verify suspicious messages, inspect root domain names carefully, and never disclose passwords or OTPs."
        )

        return {
            "response": formatted,
            "meta": {
                "intent": pred_tag,
                "confidence": round(confidence, 4),
                "semantic_score": round(sem_score, 4),
                "risk_score": round(risk_score, 4),
                "is_emergency": False,
                "low_confidence": False,
            },
        }

    def _inspect_urls_and_headers(self, text, is_hi=False):
        flags = []
        bonus = 0
        urls = re.findall(r"https?://[^\s<>'\")]+", text, flags=re.I)

        for url in urls:
            parsed = urlparse(url)
            host = (parsed.hostname or "").lower()
            if not host:
                continue

            if re.fullmatch(r"\d{1,3}(?:\.\d{1,3}){3}", host):
                flags.append(
                    f"URL सीधे IP पते ({host}) का उपयोग करता है" if is_hi else f"URL uses raw IP address ({host}) instead of a domain"
                )
                bonus += 30
            if "@" in (parsed.netloc or ""):
                flags.append(
                    "URL में '@' प्रतीक से असली गंतव्य छिपाया गया है" if is_hi else "URL contains '@' userinfo trick hiding the true destination host"
                )
                bonus += 30
            if "xn--" in host:
                flags.append(
                    f"Punycode/IDN होमोग्राफ़ डोमेन संदिग्ध ({host})" if is_hi else f"Punycode / IDN homograph domain detected ({host})"
                )
                bonus += 25
            tld = host.rsplit(".", 1)[-1] if "." in host else ""
            if tld in RISKY_TLDS:
                flags.append(
                    f"अक्सर स्कैम में प्रयुक्त TLD '.{tld}' ({host})" if is_hi else f"High-abuse top-level domain '.{tld}' in {host}"
                )
                bonus += 20
            if host.count(".") >= 3:
                flags.append(
                    f"भ्रामक बहु-स्तरीय सबडोमेन ({host})" if is_hi else f"Deeply nested subdomains attempting domain spoofing ({host})"
                )
                bonus += 15

        # Brand typosquatting check across full message/headers
        for brand, pattern in BRAND_LOOKALIKES:
            if pattern.search(text):
                flags.append(
                    f"प्रमुख ब्रांड '{brand}' की नकल / टाइपोस्क्वाटिंग संकेत" if is_hi else f"Lookalike / typosquatted brand domain mimicking '{brand}'"
                )
                bonus += 30
                break

        # From vs Reply-To header domain mismatch
        from_match = re.search(r"(?im)^from:.*?@([a-z0-9.-]+)", text)
        reply_match = re.search(r"(?im)^reply-to:.*?@([a-z0-9.-]+)", text)
        if from_match and reply_match:
            from_dom = from_match.group(1).lower()
            reply_dom = reply_match.group(1).lower()
            if from_dom != reply_dom:
                flags.append(
                    f"From ({from_dom}) और Reply-To ({reply_dom}) डोमेन मेल नहीं खाते"
                    if is_hi
                    else f"Sender domain mismatch: From (@{from_dom}) differs from Reply-To (@{reply_dom})"
                )
                bonus += 25

        return urls, flags, bonus

    def analyze_phishing(self, text, language="en"):
        """Neural + URL Forensics + Heuristic Phishing & Scam Analyzer (EN & HI)."""
        is_hi = language == "hi" or self.detect_language(text) == "hi"
        text_lower = text.lower()
        red_flags = []
        base_score = 10

        indicators = [
            (
                r"(urgent|immediate|suspended|blocked|24 hours|within 10 minutes|खाता बंद|तुरंत)",
                "तात्कालिकता / खाता बंद करने की धमकी" if is_hi else "High urgency / psychological coercion tactic",
                25,
            ),
            (
                r"(verify your identity|confirm password|enter otp|cvv|share pin|अपना otp|पिन दर्ज)",
                "पासवर्ड, OTP, PIN या CVV चुराने का प्रयास" if is_hi else "Credential / banking secret harvesting attempt",
                30,
            ),
            (
                r"(https?://\S+)",
                "संदेश में बाहरी लिंक मौजूद है (डोमेन जांच आवश्यक)" if is_hi else "Embedded URL link detected (requires domain verification)",
                10,
            ),
            (
                r"(bit\.ly|tinyurl|is\.gd|t\.co|cutt\.ly)",
                "असली लिंक छिपाने वाला शॉर्ट URL" if is_hi else "Obfuscated / shortened URL (hides true destination)",
                25,
            ),
            (
                r"(\.exe|\.scr|\.bat|\.zip|\.iso|\.apk|\.vbs)\b",
                "जोखिमपूर्ण फ़ाइल अटैचमेंट (.zip/.exe/.apk)" if is_hi else "Risky file attachment indicator (potential malware payload)",
                30,
            ),
            (
                r"(won lottery|prize|gift card|bonus|free cash|₹\s*\d+|इनाम जीता)",
                "अनपेक्षित इनाम, लॉटरी या गिफ्ट कार्ड का लालच" if is_hi else "Unsolicited reward / lure baiting mechanism",
                20,
            ),
            (
                r"(download anydesk|install teamviewer|screen share|quicksupport)",
                "रिमोट स्क्रीन-शेयरिंग ऐप डाउनलोड कराने की चाल" if is_hi else "Remote desktop control lure (KYC / refund fraud)",
                35,
            ),
        ]

        for pattern, desc, weight in indicators:
            if re.search(pattern, text_lower):
                red_flags.append(desc)
                base_score += weight

        urls, url_flags, url_bonus = self._inspect_urls_and_headers(text, is_hi=is_hi)
        red_flags.extend(url_flags)
        heuristic_score = min(base_score + url_bonus, 100)

        neural_risk = None
        if self.loaded:
            ids, mask = self.tokenizer.encode(text, max_length=64)
            with torch.no_grad():
                out = self.model(torch.tensor([ids]), torch.tensor([mask]))
                neural_risk = round(float(out["risk_score"].item()) * 100, 1)
            # Heuristic/URL forensics weighted higher when explicit red flags exist
            score = int(0.7 * heuristic_score + 0.3 * neural_risk) if red_flags else int(0.5 * heuristic_score + 0.5 * neural_risk)
        else:
            score = heuristic_score

        score = max(0, min(score, 100))

        if score >= 70:
            category = "गंभीर फ़िशिंग खतरा" if is_hi else "CRITICAL PHISHING THREAT"
            verdict = (
                "किसी लिंक पर क्लिक न करें, जवाब न दें और पासवर्ड, PIN या OTP साझा न करें।"
                if is_hi
                else "DO NOT CLICK, DO NOT REPLY, AND NEVER SHARE PASSWORDS OR OTPS."
            )
        elif score >= 40:
            category = "संदिग्ध / संभावित स्कैम" if is_hi else "SUSPICIOUS / POTENTIAL SCAM"
            verdict = (
                "अत्यधिक सावधानी बरतें। आधिकारिक ऐप या वेबसाइट से स्वयं पुष्टि करें।"
                if is_hi
                else "Exercise high caution. Independently verify sender through official channels."
            )
        else:
            category = "कम जोखिम संदेश" if is_hi else "LOW RISK MESSAGE"
            verdict = (
                "कोई स्पष्ट फ़िशिंग संकेत नहीं मिला, फिर भी अनपेक्षित भुगतान या लॉगिन अनुरोध जांचें।"
                if is_hi
                else "No blatant phishing red flags detected, but always verify unexpected requests."
            )

        return {
            "score": score,
            "risk_level": category,
            "verdict": verdict,
            "red_flags": red_flags,
            "flag_count": len(red_flags),
            "extracted_urls": urls,
            "signals": {
                "heuristic_score": heuristic_score,
                "neural_score": neural_risk,
            },
        }

    def get_session(self, session_id):
        if session_id not in self.sessions:
            self.sessions[session_id] = {
                "quiz_idx": 0,
                "score": 0,
                "quiz_active": False,
                "category": None,
            }
        return self.sessions[session_id]
