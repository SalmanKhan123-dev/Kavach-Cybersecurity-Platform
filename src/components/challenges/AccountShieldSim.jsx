import { useState } from "react";
import {
  LockKeyhole,
  Eye,
  EyeOff,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
} from "lucide-react";
import { mfaQuestions } from "../../data/challenges";
import { useLanguage } from "../../hooks/useLanguage";

const COMMON_WEAK = [
  "password",
  "123456",
  "qwerty",
  "admin",
  "welcome",
  "letmein",
  "kavach",
  "india123",
];

function evaluatePassword(pw) {
  const checks = {
    length12: pw.length >= 12,
    upperLower: /[a-z]/.test(pw) && /[A-Z]/.test(pw),
    numberAndSymbol: /\d/.test(pw) && /[^A-Za-z0-9]/.test(pw),
    noCommonPattern:
      pw.length > 0 &&
      !COMMON_WEAK.some((weak) => pw.toLowerCase().includes(weak)) &&
      !/(.)\1{2,}/.test(pw),
  };

  const passedCount = Object.values(checks).filter(Boolean).length;
  const score = Math.round((passedCount / 4) * 100);
  const crackTier =
    pw.length === 0
      ? "empty"
      : score === 100
      ? "centuries"
      : score >= 75
      ? "years"
      : score >= 50
      ? "hours"
      : "instant";

  return { checks, passedCount, score, crackTier };
}

const CRACK_LABELS = {
  empty: { en: "Enter a sample passphrase", hi: "नमूना पासफ़्रेज़ लिखें" },
  instant: { en: "Cracked in seconds", hi: "कुछ सेकंड में टूट सकता है" },
  hours: { en: "Cracked in hours/days", hi: "कुछ घंटों/दिनों में टूट सकता है" },
  years: { en: "Strong — years to crack", hi: "मजबूत — कई वर्ष लगेंगे" },
  centuries: { en: "Fortress — centuries to crack", hi: "अभेद्य — सदियां लगेंगी" },
};

const AccountShieldSim = ({ onComplete }) => {
  const { language } = useLanguage();
  const isHi = language === "hi";

  const [testPw, setTestPw] = useState("");
  const [showPw, setShowPw] = useState(false);

  const [qIndex, setQIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const pwAnalysis = evaluatePassword(testPw);
  const question = mfaQuestions[qIndex];
  const total = mfaQuestions.length;

  const handleSelect = (idx) => {
    if (selected !== null) return;
    const isCorrect = idx === question.correctIndex;
    const nextScore = isCorrect ? score + 1 : score;
    setSelected(idx);
    setScore(nextScore);

    if (qIndex === total - 1 && onComplete) {
      onComplete("account-shield", nextScore, total);
    }
  };

  const handleNext = () => {
    if (qIndex >= total - 1) {
      setFinished(true);
      return;
    }
    setQIndex((prev) => prev + 1);
    setSelected(null);
  };

  const handleRestart = () => {
    setQIndex(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  };

  return (
    <div className="space-y-8">
      {/* PART 1: LOCAL PASSWORD HYGIENE LAB */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-lg dark:border-slate-800 dark:bg-slate-900/80 sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500">
            <LockKeyhole size={22} />
          </div>
          <div>
            <h3 className="text-lg font-bold">
              {isHi
                ? "लैब 1: स्थानीय पासवर्ड मजबूती परीक्षक"
                : "Lab 1: Local Passphrase Strength Analyzer"}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isHi
                ? "100% ऑफलाइन ब्राउज़र जांच — कभी भी अपना असली पासवर्ड यहाँ दर्ज न करें, केवल नमूना आज़माएं।"
                : "100% in-browser check — never type your real password; test sample passphrases here."}
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-950">
          <input
            type={showPw ? "text" : "password"}
            value={testPw}
            onChange={(e) => setTestPw(e.target.value)}
            placeholder={
              isHi
                ? "एक नमूना पासफ़्रेज़ टाइप करें (जैसे: BlueRiver!72#Mango)..."
                : "Type a sample passphrase (e.g., BlueRiver!72#Mango)..."
            }
            className="w-full bg-transparent text-sm outline-none"
          />
          <button
            type="button"
            onClick={() => setShowPw((prev) => !prev)}
            className="text-slate-400 hover:text-cyan-500"
            aria-label="Toggle visibility"
          >
            {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        <div className="mt-4 flex items-center justify-between text-xs font-semibold">
          <span className="text-slate-500 dark:text-slate-400">
            {isHi ? "अनुमानित सुरक्षा स्तर:" : "Estimated Crack Resistance:"}
          </span>
          <span
            className={
              pwAnalysis.score >= 75
                ? "text-emerald-500"
                : pwAnalysis.score >= 50
                ? "text-amber-500"
                : "text-rose-500"
            }
          >
            {CRACK_LABELS[pwAnalysis.crackTier][language]}
          </span>
        </div>

        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              pwAnalysis.score >= 75
                ? "bg-emerald-500"
                : pwAnalysis.score >= 50
                ? "bg-amber-500"
                : "bg-rose-500"
            }`}
            style={{ width: `${pwAnalysis.score}%` }}
          />
        </div>

        <div className="mt-4 grid gap-2 text-xs sm:grid-cols-2">
          {[
            {
              ok: pwAnalysis.checks.length12,
              en: "12+ characters (or 4+ random words)",
              hi: "कम से कम 12 अक्षर (या 4 शब्दों का पासफ़्रेज़)",
            },
            {
              ok: pwAnalysis.checks.upperLower,
              en: "Mix of uppercase & lowercase letters",
              hi: "बड़े और छोटे अक्षरों का मिश्रण",
            },
            {
              ok: pwAnalysis.checks.numberAndSymbol,
              en: "Includes digits & special symbols",
              hi: "अंक और विशेष चिह्न शामिल",
            },
            {
              ok: pwAnalysis.checks.noCommonPattern,
              en: "No common words or repeated characters",
              hi: "कोई आम शब्द या दोहराए अक्षर नहीं",
            },
          ].map((rule, idx) => (
            <div
              key={idx}
              className={`flex items-center gap-2 rounded-lg px-3 py-2 ${
                rule.ok
                  ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                  : "bg-slate-100 text-slate-500 dark:bg-slate-800/70 dark:text-slate-400"
              }`}
            >
              {rule.ok ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
              <span>{rule[language]}</span>
            </div>
          ))}
        </div>
      </div>

      {/* PART 2: MFA & ACCOUNT DEFENSE SCENARIOS */}
      {finished ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-lg dark:border-slate-800 dark:bg-slate-900/70">
          <LockKeyhole size={44} className="mx-auto text-blue-500" />
          <h3 className="mt-4 text-2xl font-black">
            {isHi ? "खाता सुरक्षा लैब पूरा!" : "Account Defense Complete!"}
          </h3>
          <p className="mt-2 text-3xl font-black text-cyan-500">
            {score}/{total}
          </p>
          <button
            onClick={handleRestart}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
          >
            <RotateCcw size={16} />
            {isHi ? "फिर से प्रयास करें" : "Retake MFA Lab"}
          </button>
        </div>
      ) : (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-lg dark:border-slate-800 dark:bg-slate-900/80 sm:p-8">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-cyan-500">
            <span>
              {isHi ? "लैब 2: MFA एवं खाता सुरक्षा" : "Lab 2: MFA & Account Defense"}
            </span>
            <span>
              {qIndex + 1} / {total}
            </span>
          </div>

          <h4 className="mt-4 text-lg font-bold">
            {question.question[language]}
          </h4>

          <div className="mt-5 space-y-3">
            {question.options[language].map((opt, idx) => {
              const isPicked = selected === idx;
              const isRight = idx === question.correctIndex;
              let style =
                "border-slate-200 hover:border-cyan-400 dark:border-slate-700";

              if (selected !== null && isRight) {
                style = "border-emerald-500 bg-emerald-500/10";
              } else if (selected !== null && isPicked && !isRight) {
                style = "border-rose-500 bg-rose-500/10";
              }

              return (
                <button
                  key={idx}
                  disabled={selected !== null}
                  onClick={() => handleSelect(idx)}
                  className={`flex w-full items-start gap-3 rounded-xl border p-4 text-left text-sm transition ${style}`}
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold dark:bg-slate-800">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="flex-1 pt-0.5">{opt}</span>
                </button>
              );
            })}
          </div>

          {selected !== null && (
            <div className="mt-5 rounded-2xl border border-cyan-500/20 bg-cyan-500/5 p-4 text-sm">
              <p className="text-slate-700 dark:text-slate-300">
                {question.explanation[language]}
              </p>
              <div className="mt-4 flex justify-end">
                <button
                  onClick={handleNext}
                  className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
                >
                  {qIndex === total - 1
                    ? isHi
                      ? "लैब पूरा करें"
                      : "Finish Lab"
                    : isHi
                    ? "अगला प्रश्न"
                    : "Next Question"}
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AccountShieldSim;
