import { useState } from "react";
import {
  ScanLine,
  QrCode,
  Globe,
  ShieldCheck,
  ShieldAlert,
  ArrowRight,
  RotateCcw,
  Flame,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { urlQrScenarios } from "../../data/challenges";
import { useLanguage } from "../../hooks/useLanguage";

const UrlQrDetectiveSim = ({ onComplete }) => {
  const { language } = useLanguage();
  const isHi = language === "hi";

  const [index, setIndex] = useState(0);
  const [scanned, setScanned] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [choice, setChoice] = useState(null); // true = trap, false = safe
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [finished, setFinished] = useState(false);

  const scenario = urlQrScenarios[index];
  const total = urlQrScenarios.length;

  const triggerScan = () => {
    if (scanning || scanned) return;
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      setScanned(true);
    }, 650);
  };

  const handleChoose = (markedTrap) => {
    if (choice !== null) return;
    const isCorrect = markedTrap === scenario.isTrap;
    const nextScore = isCorrect ? score + 1 : score;
    setChoice(markedTrap);
    setScore(nextScore);
    setStreak((prev) => (isCorrect ? prev + 1 : 0));
    setScanned(true);

    if (index === total - 1 && onComplete) {
      onComplete("url-detective", nextScore, total);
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
    setScanned(false);
    setScanning(false);
    setScore(0);
    setStreak(0);
    setFinished(false);
  };

  if (finished) {
    const pct = Math.round((score / total) * 100);
    return (
      <div className="animate-kavach-pop rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-lg dark:border-slate-800 dark:bg-slate-900/70">
        <ScanLine size={48} className="mx-auto text-cyan-500" />
        <h3 className="mt-4 text-2xl font-black">
          {isHi ? "URL और QR एक्स-रे लैब पूरा!" : "URL & QR X-Ray Lab Complete!"}
        </h3>
        <p className="mt-2 text-4xl font-black text-cyan-500">
          {score}/{total} ({pct}%)
        </p>
        <p className="mx-auto mt-3 max-w-md text-sm text-slate-500 dark:text-slate-400">
          {pct >= 80
            ? isHi
              ? "उत्कृष्ट! अब आप सबडोमेन धोखा, Punycode और नकली QR स्टिकर आसानी से पहचान सकते हैं।"
              : "Sharp detective work! You can spot subdomain spoofing, Punycode homographs, and tampered QR stickers."
            : isHi
            ? "अच्छा अभ्यास! हमेशा '/' से ठीक पहले वाले रूट डोमेन को दाएं से बाएं पढ़ें।"
            : "Keep practicing! Always read the root domain immediately to the left of the first single '/'."}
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

  const isCorrect = choice !== null && choice === scenario.isTrap;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-500 dark:text-slate-400">
        <span>
          {isHi ? "केस" : "Case"} {index + 1} / {total}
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

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg dark:border-slate-800 dark:bg-slate-900/80">
        <div className="border-b border-slate-200 bg-slate-50 px-6 py-4 dark:border-slate-800 dark:bg-slate-950/70">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-500">
                {scenario.kind === "qr" ? (
                  <QrCode size={18} />
                ) : (
                  <Globe size={18} />
                )}
              </span>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-500">
                  {scenario.kind === "qr"
                    ? isHi
                      ? "QR स्टिकर निरीक्षण"
                      : "QR Sticker Inspection"
                    : isHi
                    ? "URL डोमेन एक्स-रे"
                    : "URL Domain X-Ray"}
                </p>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {scenario.context[language]}
                </h3>
              </div>
            </div>

            <button
              type="button"
              onClick={triggerScan}
              disabled={scanning || scanned}
              className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-2 text-xs font-bold text-cyan-600 transition hover:bg-cyan-500 hover:text-slate-950 disabled:opacity-50 dark:text-cyan-400"
            >
              <ScanLine size={14} />
              {scanning
                ? isHi
                  ? "स्कैन हो रहा है..."
                  : "Scanning..."
                : scanned
                ? isHi
                  ? "एक्स-रे पूर्ण"
                  : "X-Ray Complete"
                : isHi
                ? "एक्स-रे स्कैन चलाएं"
                : "Run X-Ray Scan"}
            </button>
          </div>
        </div>

        {/* SCAN TARGET AREA WITH ANIMATED BEAM */}
        <div className="relative p-6">
          <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 p-5 text-slate-100 dark:border-slate-800">
            {scanning && (
              <div className="animate-kavach-scan pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_16px_rgba(34,211,238,0.9)]" />
            )}

            {scenario.kind === "url" ? (
              <div className="space-y-3">
                <p className="font-mono text-xs text-slate-400">
                  {isHi ? "पता बार पूर्वावलोकन:" : "Address Bar Preview:"}
                </p>
                <div className="flex flex-wrap items-center gap-1 break-all font-mono text-sm sm:text-base">
                  <span
                    className={
                      scanned && scenario.protocol === "http://"
                        ? "rounded bg-rose-500/25 px-1.5 py-0.5 text-rose-300"
                        : "text-emerald-400"
                    }
                  >
                    {scenario.protocol}
                  </span>
                  {scenario.subdomain && (
                    <span
                      className={
                        scanned && scenario.isTrap
                          ? "rounded bg-amber-500/20 px-1.5 py-0.5 text-amber-300"
                          : "text-slate-400"
                      }
                    >
                      {scenario.subdomain}
                    </span>
                  )}
                  <span
                    className={`rounded px-1.5 py-0.5 font-bold ${
                      scanned
                        ? scenario.isTrap
                          ? "bg-rose-500/30 text-rose-200 ring-1 ring-rose-400"
                          : "bg-emerald-500/25 text-emerald-200 ring-1 ring-emerald-400"
                        : "text-white"
                    }`}
                  >
                    {scenario.rootDomain}
                  </span>
                  <span className="text-slate-500">{scenario.path}</span>
                </div>

                {scanned && (
                  <div className="animate-kavach-pop flex flex-wrap gap-2 pt-1 text-[11px]">
                    <span className="rounded-md bg-slate-800 px-2 py-1 text-slate-300">
                      {isHi ? "असली रूट डोमेन:" : "True Root Domain:"}{" "}
                      <strong className="text-cyan-300">
                        {scenario.rootDomain}
                      </strong>
                    </span>
                    <span className="rounded-md bg-slate-800 px-2 py-1 text-slate-300">
                      {isHi ? "प्रोटोकॉल:" : "Protocol:"}{" "}
                      <strong>{scenario.protocol.replace("://", "").toUpperCase()}</strong>
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-cyan-500/30 bg-slate-900 text-cyan-400">
                  <QrCode size={48} />
                </div>
                <div className="space-y-1.5 text-sm">
                  <p className="text-slate-200">{scenario.qrNote[language]}</p>
                  {scanned && (
                    <p className="animate-kavach-pop font-mono text-xs text-amber-300">
                      Decoded UPI Payee: {scenario.qrMerchantName}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {choice === null ? (
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <button
                onClick={() => handleChoose(false)}
                className="flex items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-5 py-3 text-sm font-bold text-emerald-600 transition hover:bg-emerald-500 hover:text-white dark:text-emerald-400"
              >
                <ShieldCheck size={18} />
                {isHi ? "असली / सुरक्षित" : "Verified / Safe"}
              </button>
              <button
                onClick={() => handleChoose(true)}
                className="flex items-center justify-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-5 py-3 text-sm font-bold text-rose-600 transition hover:bg-rose-500 hover:text-white dark:text-rose-400"
              >
                <ShieldAlert size={18} />
                {isHi ? "नकली / खतरनाक जाल" : "Fake / Quishing Trap"}
              </button>
            </div>
          ) : (
            <div
              className={`mt-5 rounded-2xl border p-5 ${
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
                        ? "सटीक जांच!"
                        : "Spot On!"
                      : isHi
                      ? "सावधान! चूक हो गई"
                      : "Tricky One — Missed!"}
                  </p>
                  <p className="mt-1.5 text-slate-600 dark:text-slate-300">
                    {scenario.clue[language]}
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
                      : "Finish Lab"
                    : isHi
                    ? "अगला केस"
                    : "Next Case"}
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

export default UrlQrDetectiveSim;
