import { useEffect, useState } from "react";
import {
  Smartphone,
  ArrowRight,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Zap,
  Clock,
  Flame,
} from "lucide-react";
import { scamBusterScenarios } from "../../data/challenges";
import { useLanguage } from "../../hooks/useLanguage";

const ROUND_SECONDS = 25;

const ScamBusterSim = ({ onComplete }) => {
  const { language } = useLanguage();
  const isHi = language === "hi";

  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [timerOn, setTimerOn] = useState(true);
  const [secondsLeft, setSecondsLeft] = useState(ROUND_SECONDS);
  const [finished, setFinished] = useState(false);

  const scenario = scamBusterScenarios[index];
  const total = scamBusterScenarios.length;

  useEffect(() => {
    if (!timerOn || selected !== null || finished) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [timerOn, selected, finished]);

  const handleChoose = (optIdx) => {
    if (selected !== null) return;
    const isCorrect = optIdx === scenario.correctIndex;
    const nextScore = isCorrect ? score + 1 : score;
    setSelected(optIdx);
    setScore(nextScore);
    setStreak((prev) => (isCorrect ? prev + 1 : 0));

    if (index === total - 1 && onComplete) {
      onComplete("scam-buster", nextScore, total);
    }
  };

  const handleNext = () => {
    if (index >= total - 1) {
      setFinished(true);
      return;
    }
    setIndex((prev) => prev + 1);
    setSelected(null);
    setSecondsLeft(ROUND_SECONDS);
  };

  const handleRestart = () => {
    setIndex(0);
    setSelected(null);
    setScore(0);
    setStreak(0);
    setSecondsLeft(ROUND_SECONDS);
    setFinished(false);
  };

  if (finished) {
    const pct = Math.round((score / total) * 100);
    return (
      <div className="animate-kavach-pop rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-lg dark:border-slate-800 dark:bg-slate-900/70">
        <Zap size={48} className="mx-auto text-amber-400" />
        <h3 className="mt-4 text-2xl font-black">
          {isHi ? "स्कैम डिफेंस सिमुलेशन पूरा!" : "Scam Defense Complete!"}
        </h3>
        <p className="mt-2 text-4xl font-black text-cyan-500">
          {score}/{total} ({pct}%)
        </p>
        <p className="mx-auto mt-3 max-w-md text-sm text-slate-500 dark:text-slate-400">
          {pct >= 80
            ? isHi
              ? "बेहतरीन! आप UPI, OTP, QR और रिमोट-ऐप धोखाधड़ी से बचने के नियमों को अच्छे से समझते हैं।"
              : "Excellent! You made the safest real-world decisions against UPI, OTP, QR, and job scams."
            : isHi
            ? "अच्छा प्रयास! याद रखें: पैसे पाने के लिए कभी PIN/OTP या स्क्रीन-शेयरिंग नहीं चाहिए।"
            : "Keep practicing! Remember: receiving money never requires your PIN, OTP, or screen sharing."}
        </p>
        <button
          onClick={handleRestart}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
        >
          <RotateCcw size={16} />
          {isHi ? "फिर से खेलें" : "Play Again"}
        </button>
      </div>
    );
  }

  const isCorrect = selected !== null && selected === scenario.correctIndex;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-500 dark:text-slate-400">
        <span>
          {isHi ? "परिदृश्य" : "Scenario"} {index + 1} / {total}
        </span>

        <div className="flex items-center gap-3">
          {streak >= 2 && (
            <span className="animate-kavach-pop inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-bold text-amber-500">
              <Flame size={13} />
              {streak}x
            </span>
          )}
          <button
            type="button"
            onClick={() => setTimerOn((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition ${
              !timerOn
                ? "bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                : secondsLeft <= 7
                ? "animate-pulse bg-rose-500/15 text-rose-500"
                : "bg-cyan-500/15 text-cyan-600 dark:text-cyan-400"
            }`}
          >
            <Clock size={13} />
            {timerOn
              ? `${secondsLeft}s`
              : isHi
              ? "टाइमर बंद"
              : "Timer Paused"}
          </button>
          <span className="font-semibold text-cyan-500">
            {isHi ? "स्कोर" : "Score"}: {score}
          </span>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-lg dark:border-slate-800 dark:bg-slate-900/80 sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500">
            <Smartphone size={22} />
          </div>
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-cyan-500">
              {scenario.channel}
            </span>
            <h3 className="text-xl font-bold">{scenario.title[language]}</h3>
          </div>
        </div>

        <p className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-7 text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
          {scenario.prompt[language]}
        </p>

        {timerOn && secondsLeft === 0 && selected === null && (
          <p className="mt-3 text-xs font-semibold text-amber-500">
            {isHi
              ? "दबाव समय समाप्त — याद रखें: असली जीवन में भी जल्दबाजी में निर्णय न लें, सुरक्षित विकल्प चुनें।"
              : "Pressure clock hit 0s — take a breath and still choose the safest action."}
          </p>
        )}

        <div className="mt-6 space-y-3">
          {scenario.options[language].map((opt, idx) => {
            const isPicked = selected === idx;
            const isRight = idx === scenario.correctIndex;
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
                onClick={() => handleChoose(idx)}
                className={`flex w-full items-start gap-3 rounded-xl border p-4 text-left text-sm transition ${style}`}
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold dark:bg-slate-800">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="flex-1 pt-0.5 leading-6">{opt}</span>
              </button>
            );
          })}
        </div>

        {selected !== null && (
          <div
            className={`mt-6 rounded-2xl border p-5 ${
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
              <div className="text-sm">
                <p
                  className={`font-bold ${
                    isCorrect ? "text-emerald-500" : "text-rose-500"
                  }`}
                >
                  {isCorrect
                    ? isHi
                      ? "सुरक्षित निर्णय!"
                      : "Safe Decision!"
                    : isHi
                    ? "जोखिमपूर्ण विकल्प!"
                    : "Risky Choice!"}
                </p>
                <p className="mt-1.5 text-slate-600 dark:text-slate-300">
                  {scenario.feedback[language]}
                </p>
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
                    : "See Results"
                  : isHi
                  ? "अगला परिदृश्य"
                  : "Next Scenario"}
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ScamBusterSim;
