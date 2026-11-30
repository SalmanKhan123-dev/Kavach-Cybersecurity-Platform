import { useState } from "react";
import {
  Mail,
  Paperclip,
  Link2,
  ShieldCheck,
  ShieldAlert,
  ArrowRight,
  RotateCcw,
  CheckCircle2,
  XCircle,
  ScanLine,
  Flame,
} from "lucide-react";
import { phishingInboxScenarios } from "../../data/challenges";
import { useLanguage } from "../../hooks/useLanguage";

const PhishingInboxSim = ({ onComplete }) => {
  const { language } = useLanguage();
  const isHi = language === "hi";

  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [scanning, setScanning] = useState(false);
  const [scanned, setScanned] = useState(false);
  const [finished, setFinished] = useState(false);

  const scenario = phishingInboxScenarios[index];
  const total = phishingInboxScenarios.length;

  const handleHeaderScan = () => {
    if (scanning || scanned) return;
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      setScanned(true);
    }, 650);
  };

  const handleSelect = (markedPhishing) => {
    if (choice !== null) return;
    const isCorrect = markedPhishing === scenario.isPhishing;
    const nextScore = isCorrect ? score + 1 : score;
    setChoice(markedPhishing);
    setScore(nextScore);
    setStreak((prev) => (isCorrect ? prev + 1 : 0));
    setScanned(true);

    if (index === total - 1 && onComplete) {
      onComplete("phishing-inbox", nextScore, total);
    }
  };

  const handleNext = () => {
    if (index >= total - 1) {
      setFinished(true);
      return;
    }
    setIndex((prev) => prev + 1);
    setChoice(null);
    setScanned(false);
    setScanning(false);
  };

  const handleRestart = () => {
    setIndex(0);
    setChoice(null);
    setScore(0);
    setStreak(0);
    setScanned(false);
    setScanning(false);
    setFinished(false);
  };

  if (finished) {
    const pct = Math.round((score / total) * 100);
    return (
      <div className="animate-kavach-pop rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-lg dark:border-slate-800 dark:bg-slate-900/70">
        <ShieldCheck size={48} className="mx-auto text-cyan-500" />
        <h3 className="mt-4 text-2xl font-black">
          {isHi ? "फ़िशिंग इनबॉक्स सिमुलेशन पूरा!" : "Phishing Inbox Complete!"}
        </h3>
        <p className="mt-2 text-4xl font-black text-cyan-500">
          {score}/{total} ({pct}%)
        </p>
        <p className="mx-auto mt-3 max-w-md text-sm text-slate-500 dark:text-slate-400">
          {pct >= 80
            ? isHi
              ? "शानदार! आपने स्पूफ किए गए डोमेन और संदिग्ध लिंक को सटीकता से पहचान लिया।"
              : "Sharp eye! You accurately spotted lookalike domains, deceptive links, and safe alerts."
            : isHi
            ? "अच्छा प्रयास! लिंक पर क्लिक करने से पहले हमेशा प्रेषक डोमेन और असली URL जांचें।"
            : "Good practice! Always verify the root sender domain and real link destination before clicking."}
        </p>
        <button
          onClick={handleRestart}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
        >
          <RotateCcw size={16} />
          {isHi ? "फिर से अभ्यास करें" : "Play Again"}
        </button>
      </div>
    );
  }

  const isCorrect = choice !== null && choice === scenario.isPhishing;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-500 dark:text-slate-400">
        <span>
          {isHi ? "ईमेल" : "Email"} {index + 1} / {total}
        </span>
        <div className="flex items-center gap-3">
          {streak >= 2 && (
            <span className="animate-kavach-pop inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-bold text-amber-500">
              <Flame size={13} />
              {streak}x {isHi ? "स्ट्रीक" : "Streak"}
            </span>
          )}
          <span className="font-semibold text-cyan-500">
            {isHi ? "स्कोर" : "Score"}: {score}
          </span>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg dark:border-slate-800 dark:bg-slate-900/80">
        {scanning && (
          <div className="animate-kavach-scan pointer-events-none absolute inset-x-0 top-0 z-10 h-1.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_16px_rgba(34,211,238,0.9)]" />
        )}

        <div className="border-b border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950/70">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-500">
                <Mail size={20} />
              </div>
              <div className="min-w-0 flex-1 space-y-1 text-xs sm:text-sm">
                <p className="font-bold text-slate-900 dark:text-white">
                  {scenario.subject[language]}
                </p>
                <p className="text-slate-600 dark:text-slate-300">
                  <span className="font-semibold">From:</span>{" "}
                  {scenario.fromName}{" "}
                  <code
                    className={`rounded px-1.5 py-0.5 text-xs ${
                      scanned && scenario.isPhishing
                        ? "bg-rose-500/20 text-rose-500 ring-1 ring-rose-500/40"
                        : "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-amber-300"
                    }`}
                  >
                    &lt;{scenario.fromEmail}&gt;
                  </code>
                </p>
                <p className="text-slate-500 dark:text-slate-400">
                  <span className="font-semibold">Reply-To:</span>{" "}
                  <code className="text-xs">{scenario.replyTo}</code>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleHeaderScan}
              disabled={scanning || scanned}
              className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-xs font-bold text-cyan-600 transition hover:bg-cyan-500 hover:text-slate-950 disabled:opacity-50 dark:text-cyan-400"
            >
              <ScanLine size={14} />
              {scanning
                ? isHi
                  ? "जांच जारी..."
                  : "Scanning..."
                : scanned
                ? isHi
                  ? "हेडर स्कैन पूर्ण"
                  : "Headers Inspected"
                : isHi
                ? "हेडर और लिंक स्कैन करें"
                : "Inspect Headers"}
            </button>
          </div>
        </div>

        <div className="space-y-4 p-6">
          <p className="text-sm leading-7 text-slate-700 dark:text-slate-300">
            {scenario.body[language]}
          </p>

          <div
            className={`rounded-xl border p-3.5 text-xs ${
              scanned && scenario.isPhishing
                ? "border-amber-500/40 bg-amber-500/10"
                : "border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950"
            }`}
          >
            <div className="flex items-center gap-2 font-semibold text-cyan-600 dark:text-cyan-400">
              <Link2 size={15} />
              <span>
                {isHi ? "बटन / लिंक टेक्स्ट:" : "Link Label:"} {scenario.linkText}
              </span>
            </div>
            <p className="mt-1 break-all text-slate-500 dark:text-slate-400">
              <span className="font-semibold">
                {isHi ? "वास्तविक URL गंतव्य:" : "Actual URL Destination:"}
              </span>{" "}
              <code>{scenario.actualUrl}</code>
            </p>
          </div>

          {scenario.attachment && (
            <div className="inline-flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2 text-xs font-medium text-amber-700 dark:text-amber-300">
              <Paperclip size={14} />
              <span>
                {isHi ? "अटैचमेंट:" : "Attachment:"} {scenario.attachment}
              </span>
            </div>
          )}

          {choice === null ? (
            <div className="grid gap-3 pt-2 sm:grid-cols-2">
              <button
                onClick={() => handleSelect(false)}
                className="flex items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-5 py-3 text-sm font-bold text-emerald-600 transition hover:bg-emerald-500 hover:text-white dark:text-emerald-400"
              >
                <ShieldCheck size={18} />
                {isHi ? "सुरक्षित / असली ईमेल" : "Legitimate / Safe"}
              </button>

              <button
                onClick={() => handleSelect(true)}
                className="flex items-center justify-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-5 py-3 text-sm font-bold text-rose-600 transition hover:bg-rose-500 hover:text-white dark:text-rose-400"
              >
                <ShieldAlert size={18} />
                {isHi ? "फ़िशिंग / धोखाधड़ी रिपोर्ट करें" : "Flag as Phishing"}
              </button>
            </div>
          ) : (
            <div
              className={`rounded-2xl border p-5 ${
                isCorrect
                  ? "animate-kavach-pop border-emerald-500/30 bg-emerald-500/5"
                  : "animate-kavach-shake border-rose-500/30 bg-rose-500/5"
              }`}
            >
              <div className="flex items-start gap-3">
                {isCorrect ? (
                  <CheckCircle2
                    size={20}
                    className="mt-0.5 shrink-0 text-emerald-500"
                  />
                ) : (
                  <XCircle
                    size={20}
                    className="mt-0.5 shrink-0 text-rose-500"
                  />
                )}
                <div className="space-y-2 text-sm">
                  <p
                    className={`font-bold ${
                      isCorrect ? "text-emerald-500" : "text-rose-500"
                    }`}
                  >
                    {isCorrect
                      ? isHi
                        ? "सही पहचान!"
                        : "Correct Assessment!"
                      : isHi
                      ? "चूक हो गई!"
                      : "Missed That One!"}
                  </p>
                  <p className="text-slate-600 dark:text-slate-300">
                    {scenario.explanation[language]}
                  </p>

                  {scenario.redFlags[language].length > 0 && (
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-600 dark:text-slate-400">
                      {scenario.redFlags[language].map((flag, idx) => (
                        <li key={idx}>{flag}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <div className="mt-4 flex justify-end">
                <button
                  onClick={handleNext}
                  className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
                >
                  {index === total - 1
                    ? isHi
                      ? "परिणाम देखें"
                      : "Finish Simulator"
                    : isHi
                    ? "अगला ईमेल"
                    : "Next Email"}
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PhishingInboxSim;
