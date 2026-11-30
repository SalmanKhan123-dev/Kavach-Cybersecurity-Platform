import { useEffect, useState } from "react";
import {
  Radar,
  ShieldAlert,
  ShieldCheck,
  Heart,
  Flame,
  Clock,
  Play,
  RotateCcw,
} from "lucide-react";
import { threatBlitzCards } from "../../data/challenges";
import { useLanguage } from "../../hooks/useLanguage";

const BLITZ_SECONDS = 45;

const ThreatBlitzSim = ({ onComplete }) => {
  const { language } = useLanguage();
  const isHi = language === "hi";

  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [timeLeft, setTimeLeft] = useState(BLITZ_SECONDS);
  const [cardIdx, setCardIdx] = useState(0);
  const [lives, setLives] = useState(3);
  const [correctCount, setCorrectCount] = useState(0);
  const [points, setPoints] = useState(0);
  const [streak, setStreak] = useState(0);
  const [lastFeedback, setLastFeedback] = useState(null);

  const total = threatBlitzCards.length;
  const currentCard = threatBlitzCards[cardIdx];

  useEffect(() => {
    if (!started || finished) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setFinished(true);
          if (onComplete) {
            onComplete("live-threat-radar", correctCount, total);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [started, finished, correctCount, total, onComplete]);

  const startBlitz = () => {
    setStarted(true);
    setFinished(false);
    setTimeLeft(BLITZ_SECONDS);
    setCardIdx(0);
    setLives(3);
    setCorrectCount(0);
    setPoints(0);
    setStreak(0);
    setLastFeedback(null);
  };

  const handleDecision = (blockedThreat) => {
    if (!started || finished || !currentCard) return;

    const isRight = blockedThreat === currentCard.isThreat;
    const nextStreak = isRight ? streak + 1 : 0;
    const multiplier = Math.min(1 + Math.floor(nextStreak / 2), 3);
    const nextCorrect = isRight ? correctCount + 1 : correctCount;
    const nextLives = isRight ? lives : Math.max(lives - 1, 0);

    setCorrectCount(nextCorrect);
    setStreak(nextStreak);
    setLives(nextLives);
    if (isRight) {
      setPoints((prev) => prev + 100 * multiplier);
    }

    setLastFeedback({
      isRight,
      reason: currentCard.reason[language],
      key: currentCard.id,
    });

    const isLast = cardIdx >= total - 1;
    if (nextLives <= 0 || isLast) {
      setFinished(true);
      if (onComplete) {
        onComplete("live-threat-radar", nextCorrect, total);
      }
      return;
    }

    setCardIdx((prev) => prev + 1);
  };

  if (!started) {
    return (
      <div className="rounded-3xl border border-cyan-500/25 bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950 p-8 text-center text-white shadow-xl">
        <div className="relative mx-auto flex h-24 w-24 items-center justify-center rounded-full border border-cyan-400/30 bg-cyan-500/10">
          <div className="animate-kavach-radar absolute inset-1 rounded-full border-t-2 border-cyan-400/80" />
          <Radar size={40} className="text-cyan-400" />
        </div>

        <h3 className="mt-5 text-2xl font-black">
          {isHi
            ? "45-सेकंड लाइव थ्रेट रडार ब्लिट्ज़"
            : "45-Second Live Threat Radar Blitz"}
        </h3>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-slate-300">
          {isHi
            ? "रडार पर आने वाले 8 वास्तविक संदेशों और संकेतों को 45 सेकंड में परखें। सही निर्णय पर कॉम्बो बोनस मिलेगा और 3 शील्ड लाइफ मिलेंगी!"
            : "Triage 8 incoming alerts in 45 seconds. Block real threats and allow safe actions—build combo streaks while protecting your 3 Shield Hearts!"}
        </p>

        <button
          onClick={startBlitz}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-6 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-300"
        >
          <Play size={17} fill="currentColor" />
          {isHi ? "थ्रेट रडार शुरू करें" : "Launch Threat Blitz"}
        </button>
      </div>
    );
  }

  if (finished) {
    const pct = Math.round((correctCount / total) * 100);
    return (
      <div className="animate-kavach-pop rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-lg dark:border-slate-800 dark:bg-slate-900/70">
        <Radar size={48} className="mx-auto text-cyan-500" />
        <h3 className="mt-4 text-2xl font-black">
          {lives === 0
            ? isHi
              ? "शील्ड समाप्त — मिशन रिपोर्ट"
              : "Shield Depleted — Mission Report"
            : isHi
            ? "थ्रेट ब्लिट्ज़ पूर्ण!"
            : "Threat Blitz Complete!"}
        </h3>
        <div className="mt-4 flex flex-wrap justify-center gap-4">
          <div className="rounded-2xl bg-cyan-500/10 px-5 py-3">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isHi ? "सटीकता" : "Accuracy"}
            </p>
            <p className="text-3xl font-black text-cyan-500">
              {correctCount}/{total} ({pct}%)
            </p>
          </div>
          <div className="rounded-2xl bg-amber-500/10 px-5 py-3">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isHi ? "रडार अंक" : "Blitz Points"}
            </p>
            <p className="text-3xl font-black text-amber-500">{points}</p>
          </div>
        </div>

        {lastFeedback && (
          <p className="mx-auto mt-4 max-w-md text-xs text-slate-500 dark:text-slate-400">
            {lastFeedback.reason}
          </p>
        )}

        <button
          onClick={startBlitz}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
        >
          <RotateCcw size={16} />
          {isHi ? "फिर से खेलें" : "Play Again"}
        </button>
      </div>
    );
  }

  const multiplier = Math.min(1 + Math.floor(streak / 2), 3);

  return (
    <div className="space-y-5">
      {/* HUD BAR */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
        <div className="flex items-center gap-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <Heart
              key={i}
              size={18}
              className={
                i < lives
                  ? "fill-rose-500 text-rose-500 transition-transform"
                  : "text-slate-300 dark:text-slate-700"
              }
            />
          ))}
        </div>

        <div className="flex items-center gap-4 text-xs font-bold">
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-1 text-amber-500">
            <Flame size={13} />
            {multiplier}x • {points} XP
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 ${
              timeLeft <= 10
                ? "animate-pulse bg-rose-500/15 text-rose-500"
                : "bg-cyan-500/15 text-cyan-500"
            }`}
          >
            <Clock size={13} />
            {timeLeft}s
          </span>
        </div>
      </div>

      {/* TIMER BAR */}
      <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
        <div
          className={`h-full rounded-full transition-all duration-700 ${
            timeLeft <= 10 ? "bg-rose-500" : "bg-cyan-500"
          }`}
          style={{ width: `${(timeLeft / BLITZ_SECONDS) * 100}%` }}
        />
      </div>

      {/* INCOMING ALERT CARD */}
      <div
        key={currentCard.id}
        className="animate-kavach-pop rounded-3xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900/80 sm:p-8"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/10 px-3 py-1 text-xs font-bold text-cyan-500">
            <Radar size={14} className="animate-spin" />
            {currentCard.source}
          </span>
          <span className="text-xs text-slate-400">
            {cardIdx + 1} / {total}
          </span>
        </div>

        <p className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-base font-medium leading-7 text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100">
          {currentCard.text[language]}
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <button
            onClick={() => handleDecision(true)}
            className="flex items-center justify-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-5 py-3.5 text-sm font-bold text-rose-600 transition hover:bg-rose-500 hover:text-white dark:text-rose-400"
          >
            <ShieldAlert size={18} />
            {isHi ? "खतरा ब्लॉक करें" : "Block Threat"}
          </button>

          <button
            onClick={() => handleDecision(false)}
            className="flex items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-5 py-3.5 text-sm font-bold text-emerald-600 transition hover:bg-emerald-500 hover:text-white dark:text-emerald-400"
          >
            <ShieldCheck size={18} />
            {isHi ? "सुरक्षित है — अनुमति दें" : "Allow Safe"}
          </button>
        </div>

        {lastFeedback && (
          <div
            key={lastFeedback.key}
            className={`mt-4 rounded-xl border px-4 py-2.5 text-xs ${
              lastFeedback.isRight
                ? "animate-kavach-pop border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                : "animate-kavach-shake border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300"
            }`}
          >
            <strong>
              {lastFeedback.isRight
                ? isHi
                  ? "पिछला कार्ड सही! "
                  : "Previous card correct! "
                : isHi
                ? "पिछले कार्ड में चूक: "
                : "Previous card missed: "}
            </strong>
            {lastFeedback.reason}
          </div>
        )}
      </div>
    </div>
  );
};

export default ThreatBlitzSim;
