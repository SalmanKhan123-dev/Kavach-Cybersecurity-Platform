import { useEffect, useState } from "react";
import {
  ArrowRight,
  ShieldCheck,
  ShieldAlert,
  PlayCircle,
  BrainCircuit,
  Bot,
  LockKeyhole,
  TriangleAlert,
  Award,
  RotateCcw,
  FileSearch,
  PhoneCall,
  Sparkles,
  CheckCircle2,
  QrCode,
  Wifi,
  ShoppingBag,
  MessageSquareWarning,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "../hooks/useLanguage";
import translations from "../data/translations";
import videos from "../data/videos";
import {
  everydayThreats,
  howItWorksSteps,
  quickActions,
} from "../data/homeContent";
import {
  PROGRESS_EVENT,
  computeReadinessSummary,
  readProgress,
  resetAllProgress,
} from "../utils/progressStorage";

const TOTAL_CATEGORIES = 11;
const TOTAL_CHALLENGES = 5;

const HERO_SAMPLES = [
  {
    id: "upi",
    label: { en: "UPI Refund Trap", hi: "UPI रिफंड जाल" },
    sender: "+91 98XXX-XXXXX • WhatsApp",
    text: {
      en: "Hi, I sent Rs. 2,000 refund! Scan this QR code and enter your UPI PIN to receive the money in your account.",
      hi: "नमस्ते, मैंने ₹2,000 रिफंड भेजा है! खाते में पैसे पाने के लिए यह QR कोड स्कैन करके UPI PIN डालें।",
    },
    risk: 94,
    verdict: {
      en: "SCAM ALERT — You NEVER enter a UPI PIN or scan QR to receive money.",
      hi: "स्कैम चेतावनी — पैसे प्राप्त करने के लिए कभी UPI PIN या QR स्कैन नहीं चाहिए।",
    },
    flags: {
      en: ["Asks for UPI PIN to receive funds", "Reverse QR payment trick"],
      hi: ["पैसे पाने के लिए UPI PIN मांगता है", "नकली QR भुगतान जाल"],
    },
  },
  {
    id: "kyc",
    label: { en: "Fake Bank KYC", hi: "नकली बैंक KYC" },
    sender: "alert@sb1-kyc-update.xyz",
    text: {
      en: "URGENT: Your bank account will be blocked within 24 hours. Click http://sb1-kyc-update.xyz and enter OTP.",
      hi: "तुरंत चेतावनी: 24 घंटे में आपका बैंक खाता बंद होगा। http://sb1-kyc-update.xyz पर जाकर OTP भरें।",
    },
    risk: 97,
    verdict: {
      en: "CRITICAL PHISHING — Lookalike domain 'sb1-kyc-update.xyz' + urgency + OTP theft.",
      hi: "गंभीर फ़िशिंग — नकली डोमेन 'sb1-kyc-update.xyz', जल्दबाजी और OTP चोरी।",
    },
    flags: {
      en: ["Typosquatted '.xyz' domain", "24-hour panic deadline + OTP lure"],
      hi: ["नकली '.xyz' डोमेन", "24-घंटे की धमकी और OTP मांग"],
    },
  },
];

const QUICK_ICONS = {
  "inspect-message": FileSearch,
  "emergency-help": PhoneCall,
  "practice-simulators": ShieldAlert,
};

const THREAT_ICONS = {
  upi: QrCode,
  "otp-banking": MessageSquareWarning,
  phishing: ShieldAlert,
  passwords: LockKeyhole,
  "online-shopping": ShoppingBag,
  "public-wifi": Wifi,
};

const STEP_ACCENTS = [
  "bg-cyan-500/12 text-cyan-700 dark:text-cyan-300",
  "bg-indigo-500/12 text-indigo-700 dark:text-indigo-300",
  "bg-violet-500/12 text-violet-700 dark:text-violet-300",
  "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
];

const THREAT_ACCENTS = {
  upi: {
    icon: "bg-indigo-500/12 text-indigo-600 dark:text-indigo-400",
    hover: "hover:border-indigo-400/70",
  },
  "otp-banking": {
    icon: "bg-rose-500/12 text-rose-600 dark:text-rose-400",
    hover: "hover:border-rose-400/70",
  },
  phishing: {
    icon: "bg-amber-500/12 text-amber-600 dark:text-amber-400",
    hover: "hover:border-amber-400/70",
  },
  passwords: {
    icon: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
    hover: "hover:border-emerald-400/70",
  },
  "online-shopping": {
    icon: "bg-violet-500/12 text-violet-600 dark:text-violet-400",
    hover: "hover:border-violet-400/70",
  },
  "public-wifi": {
    icon: "bg-sky-500/12 text-sky-600 dark:text-sky-400",
    hover: "hover:border-sky-400/70",
  },
};

const Home = () => {
  const { language } = useLanguage();
  const isHi = language === "hi";
  const t = translations[language];
  const h = t.home;

  const [progressData, setProgressData] = useState(() => readProgress());
  const [confirmReset, setConfirmReset] = useState(false);
  const [activeHeroSample, setActiveHeroSample] = useState(0);

  useEffect(() => {
    const syncProgress = () => {
      setProgressData(readProgress());
    };

    window.addEventListener("storage", syncProgress);
    window.addEventListener(PROGRESS_EVENT, syncProgress);
    return () => {
      window.removeEventListener("storage", syncProgress);
      window.removeEventListener(PROGRESS_EVENT, syncProgress);
    };
  }, []);

  const totalVideos = videos.length;
  const summary = computeReadinessSummary(progressData, {
    totalVideos,
    totalCategories: TOTAL_CATEGORIES,
    totalChallenges: TOTAL_CHALLENGES,
  });

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    setProgressData(resetAllProgress());
    setConfirmReset(false);
  };

  const nextAction =
    summary.videosDone < totalVideos
      ? {
          to: "/awareness",
          label: isHi
            ? `अगला कदम: पाठ देखें (${summary.videosDone}/${totalVideos})`
            : `Next Step: Watch Lessons (${summary.videosDone}/${totalVideos})`,
        }
      : summary.challengesCompleted < TOTAL_CHALLENGES
      ? {
          to: "/challenges",
          label: isHi
            ? `अगला कदम: स्कैम सिम्युलेटर खेलें (${summary.challengesCompleted}/${TOTAL_CHALLENGES})`
            : `Next Step: Try Scam Simulators (${summary.challengesCompleted}/${TOTAL_CHALLENGES})`,
        }
      : {
          to: "/assessment?mode=full",
          label: isHi
            ? "अगला कदम: 20-प्रश्नों का मिश्रित टेस्ट दें"
            : "Next Step: Take 20-Question Mixed Test",
        };

  const heroSample = HERO_SAMPLES[activeHeroSample];

  return (
    <div className="overflow-hidden">
      {/* ========================================= */}
      {/* 1. HERO + INTERACTIVE SCAM SPOTTER */}
      {/* ========================================= */}

      <section className="cyber-grid-bg relative flex min-h-[calc(100vh-73px)] items-center">
        <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute left-1/4 top-16 h-80 w-80 rounded-full bg-cyan-500/12 blur-3xl" />
          <div className="absolute right-10 top-1/3 h-96 w-96 rounded-full bg-blue-600/10 blur-3xl" />
          <div className="absolute bottom-0 left-1/2 h-64 w-64 rounded-full bg-purple-500/10 blur-3xl" />
        </div>

        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-14 lg:grid-cols-12 lg:py-20">
          {/* LEFT COLUMN */}
          <div className="lg:col-span-7">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-500/25 bg-cyan-500/10 px-4 py-1.5 text-xs font-semibold tracking-wider text-cyan-600 dark:text-cyan-400">
              <ShieldCheck size={15} />
              {h.badge}
            </div>

            <h1 className="max-w-3xl text-4xl font-black leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
              {h.title}
              <span className="mt-1 block bg-gradient-to-r from-cyan-400 via-sky-500 to-blue-600 bg-clip-text text-transparent">
                {h.titleHighlight}
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg dark:text-slate-300">
              {h.subtitle}
            </p>

            {/* Primary CTAs */}
            <div className="mt-8 flex flex-wrap gap-3.5">
              <Link
                to="/awareness"
                className="kavach-btn-primary group inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold transition"
              >
                <PlayCircle size={19} />
                {h.startLearning}
                <ArrowRight
                  size={17}
                  className="transition group-hover:translate-x-1"
                />
              </Link>

              <Link
                to="/chatbot?tab=analyzer"
                className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-white/85 px-6 py-3.5 text-sm font-bold text-slate-800 backdrop-blur transition hover:border-indigo-400 hover:text-indigo-600 dark:border-indigo-500/25 dark:bg-slate-900/80 dark:text-white dark:hover:border-cyan-400 dark:hover:text-cyan-300"
              >
                <FileSearch size={19} />
                {h.takeAssessment}
              </Link>
            </div>

            {/* Key Platform Metrics */}
            <div className="mt-10 grid max-w-xl grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-2xl border border-cyan-500/20 bg-white/80 p-3.5 backdrop-blur dark:border-cyan-500/20 dark:bg-slate-900/65">
                <p className="text-2xl font-black text-cyan-600 dark:text-cyan-400">
                  {totalVideos}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {h.awarenessVideos}
                </p>
              </div>
              <div className="rounded-2xl border border-indigo-500/20 bg-white/80 p-3.5 backdrop-blur dark:border-indigo-500/20 dark:bg-slate-900/65">
                <p className="text-2xl font-black text-indigo-600 dark:text-indigo-400">
                  110
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {h.cyberChallenges}
                </p>
              </div>
              <div className="rounded-2xl border border-violet-500/20 bg-white/80 p-3.5 backdrop-blur dark:border-violet-500/20 dark:bg-slate-900/65">
                <p className="text-2xl font-black text-violet-600 dark:text-violet-400">
                  1.34M
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isHi ? "स्थानीय AI मॉडल" : "Local AI Params"}
                </p>
              </div>
              <div className="rounded-2xl border border-emerald-500/20 bg-white/80 p-3.5 backdrop-blur dark:border-emerald-500/20 dark:bg-slate-900/65">
                <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                  2
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {h.languages}
                </p>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: LIVE 5-SECOND SCAM PREVIEW WIDGET */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-cyan-500/25 bg-white/90 p-6 shadow-2xl shadow-cyan-500/10 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/90">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-500/10 text-rose-500">
                    <TriangleAlert size={17} />
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-cyan-500">
                      {isHi ? "लाइव उदाहरण" : "Live Scam Example"}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {isHi
                        ? "5 सेकंड में खतरा पहचानना देखें"
                        : "See how Kavach spots red flags in 5s"}
                    </p>
                  </div>
                </div>

                <div className="flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-800 dark:bg-slate-950">
                  {HERO_SAMPLES.map((sample, idx) => (
                    <button
                      key={sample.id}
                      onClick={() => setActiveHeroSample(idx)}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                        activeHeroSample === idx
                          ? "bg-white text-cyan-600 shadow-xs dark:bg-slate-800 dark:text-cyan-400"
                          : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      {sample.label[language]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mock Suspicious Message */}
              <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
                <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  From: {heroSample.sender}
                </p>
                <p className="mt-2 text-sm leading-6 text-slate-800 dark:text-slate-200">
                  &ldquo;{heroSample.text[language]}&rdquo;
                </p>
              </div>

              {/* Instant Analysis Result */}
              <div className="mt-4 rounded-2xl border border-rose-500/30 bg-rose-500/5 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-rose-500">
                    {isHi ? "खतरा स्कोर" : "Detected Risk Score"}
                  </span>
                  <span className="rounded-full bg-rose-500/15 px-2.5 py-0.5 text-xs font-black text-rose-500">
                    {heroSample.risk}/100
                  </span>
                </div>

                <p className="mt-2 text-xs font-semibold leading-5 text-slate-800 dark:text-slate-200">
                  {heroSample.verdict[language]}
                </p>

                <ul className="mt-2.5 space-y-1">
                  {heroSample.flags[language].map((flag, i) => (
                    <li
                      key={i}
                      className="flex items-center gap-1.5 text-xs text-rose-700 dark:text-rose-300"
                    >
                      <CheckCircle2 size={13} className="shrink-0" />
                      <span>{flag}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-1">
                <Link
                  to="/chatbot?tab=analyzer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-600 transition hover:underline dark:text-cyan-400"
                >
                  {isHi
                    ? "अपना संदेश जांचें"
                    : "Test your own message"}
                  <ArrowRight size={14} />
                </Link>
                <Link
                  to="/challenges"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-cyan-500 dark:text-slate-400"
                >
                  {isHi ? "सिम्युलेटर आज़माएं" : "Try Interactive Labs"}
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================= */}
      {/* 2. WHAT BRINGS YOU HERE TODAY? (3 QUICK PATHS) */}
      {/* ========================================= */}

      <section className="border-t border-slate-200 bg-slate-50/80 py-14 dark:border-slate-800 dark:bg-slate-900/30">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-cyan-500">
                {isHi ? "सीधी शुरुआत" : "INSTANT HELP"}
              </p>
              <h2 className="mt-2 text-2xl font-black sm:text-3xl">
                {isHi
                  ? "आज आपको किस चीज़ में मदद चाहिए?"
                  : "What brings you here today?"}
              </h2>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {isHi
                ? "बिना किसी लॉगिन के सीधे अपनी जरूरत का टूल चुनें।"
                : "No login needed — jump straight to the tool you need."}
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {quickActions.map((action) => {
              const Icon = QUICK_ICONS[action.id] || ShieldCheck;
              const toneStyles =
                action.tone === "rose"
                  ? "border-rose-500/25 hover:border-rose-400 bg-rose-500/5"
                  : action.tone === "emerald"
                  ? "border-emerald-500/25 hover:border-emerald-400 bg-emerald-500/5"
                  : "border-cyan-500/25 hover:border-cyan-400 bg-cyan-500/5";
              const iconBg =
                action.tone === "rose"
                  ? "bg-rose-500/15 text-rose-500"
                  : action.tone === "emerald"
                  ? "bg-emerald-500/15 text-emerald-500"
                  : "bg-cyan-500/15 text-cyan-500";
              const ctaText =
                action.tone === "rose"
                  ? "text-rose-500"
                  : action.tone === "emerald"
                  ? "text-emerald-500"
                  : "text-cyan-500";

              return (
                <Link
                  key={action.id}
                  to={action.to}
                  className={`group flex flex-col justify-between rounded-2xl border p-6 transition hover:-translate-y-1 hover:shadow-lg ${toneStyles}`}
                >
                  <div>
                    <div
                      className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${iconBg}`}
                    >
                      <Icon size={22} />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      {action.title[language]}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                      {action.description[language]}
                    </p>
                  </div>

                  <span
                    className={`mt-5 inline-flex items-center gap-2 text-sm font-bold ${ctaText}`}
                  >
                    {action.cta[language]}
                    <ArrowRight
                      size={15}
                      className="transition group-hover:translate-x-1"
                    />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ========================================= */}
      {/* 3. HOW KAVACH WORKS — 4 SIMPLE STEPS */}
      {/* ========================================= */}

      <section className="border-t border-slate-200 py-16 dark:border-slate-800">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-10 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-cyan-500">
              {h.featuresBadge}
            </p>
            <h2 className="mt-2 text-3xl font-black sm:text-4xl">
              {isHi
                ? "कवच का उपयोग कैसे करें — 4 आसान चरण"
                : "How Kavach works — 4 simple steps"}
            </h2>
            <p className="mt-3 text-slate-500 dark:text-slate-400">
              {isHi
                ? "हर व्यक्ति (छात्र, अभिभावक या कर्मचारी) के लिए सरल और व्यावहारिक सुरक्षा प्रशिक्षण।"
                : "Built so anyone—students, parents, seniors, or teams—can build real digital safety habits quickly."}
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {howItWorksSteps.map((item, idx) => (
              <Link
                key={item.step}
                to={item.to}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:border-indigo-400 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900/65"
              >
                <div>
                  <span
                    className={`inline-block rounded-lg px-2.5 py-1 font-mono text-xs font-black ${
                      STEP_ACCENTS[idx % STEP_ACCENTS.length]
                    }`}
                  >
                    STEP {item.step}
                  </span>
                  <h3 className="mt-4 text-lg font-bold">
                    {item.title[language]}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                    {item.description[language]}
                  </p>
                </div>

                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-sky-600 dark:text-cyan-400">
                  {item.cta[language]}
                  <ArrowRight
                    size={15}
                    className="transition group-hover:translate-x-1"
                  />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================= */}
      {/* 4. EVERYDAY THREATS & GOLDEN RULES */}
      {/* ========================================= */}

      <section className="border-t border-slate-200 bg-slate-50/60 py-16 dark:border-slate-800 dark:bg-slate-900/20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-widest text-cyan-500">
                {isHi ? "मुख्य साइबर खतरे" : "EVERYDAY THREAT GUIDE"}
              </p>
              <h2 className="mt-2 text-3xl font-black sm:text-4xl">
                {isHi
                  ? "सबसे आम ऑनलाइन स्कैम और उनके सुनहरे नियम"
                  : "Common scams & the golden rule for each"}
              </h2>
            </div>

            <Link
              to="/assessment"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold transition hover:border-cyan-400 hover:text-cyan-500 dark:border-slate-700 dark:bg-slate-900"
            >
              <BrainCircuit size={16} />
              {isHi ? "सभी 11 विषय देखें" : "Explore All 11 Topics"}
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {everydayThreats.map((threat) => {
              const Icon = THREAT_ICONS[threat.categoryId] || ShieldCheck;
              const accent = THREAT_ACCENTS[threat.categoryId] || {
                icon: "bg-cyan-500/10 text-cyan-500",
                hover: "hover:border-cyan-400",
              };
              return (
                <Link
                  key={threat.categoryId}
                  to={`/assessment?category=${threat.categoryId}`}
                  className={`group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900/70 ${accent.hover}`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        className={`flex h-10 w-10 items-center justify-center rounded-xl ${accent.icon}`}
                      >
                        <Icon size={20} />
                      </span>
                      <span className="text-xs font-semibold text-slate-400 group-hover:text-sky-500 dark:group-hover:text-cyan-400">
                        {isHi ? "10 प्रश्न →" : "10 Questions →"}
                      </span>
                    </div>

                    <h3 className="mt-4 text-lg font-bold">
                      {threat.title[language]}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                      {threat.summary[language]}
                    </p>
                  </div>

                  <div className="mt-4 rounded-xl border border-amber-500/20 bg-amber-500/8 px-3.5 py-2.5 text-xs font-semibold leading-5 text-amber-800 dark:text-amber-300">
                    {threat.goldenRule[language]}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ========================================= */}
      {/* 5. UNIFIED TRAINING PROGRESS & NEXT STEP */}
      {/* ========================================= */}

      <section className="border-t border-slate-200 py-16 dark:border-slate-800">
        <div className="mx-auto max-w-7xl px-6">
          <div className="rounded-3xl border border-cyan-500/20 bg-gradient-to-br from-cyan-500/5 via-blue-500/5 to-purple-500/5 p-8 shadow-xl dark:border-cyan-500/10">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-xl">
                <div className="mb-3 flex items-center gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/10">
                    <ShieldCheck className="text-cyan-400" size={22} />
                  </div>
                  <p className="text-sm font-semibold uppercase tracking-widest text-cyan-500">
                    {isHi ? "आपकी प्रशिक्षण प्रगति" : "Your Training Progress"}
                  </p>
                </div>

                <h2 className="text-2xl font-bold sm:text-3xl">
                  {isHi
                    ? "अपनी साइबर सुरक्षा तैयारी ट्रैक करें"
                    : "Track your cyber readiness at a glance"}
                </h2>

                <div className="mt-4 grid grid-cols-3 gap-3">
                  <div className="rounded-xl border border-slate-200/70 bg-white/80 px-3 py-2.5 dark:border-slate-800 dark:bg-slate-900/60">
                    <p className="text-lg font-bold text-slate-900 dark:text-white">
                      {summary.videosDone}/{totalVideos}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {h.videosLabel}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200/70 bg-white/80 px-3 py-2.5 dark:border-slate-800 dark:bg-slate-900/60">
                    <p className="text-lg font-bold text-slate-900 dark:text-white">
                      {summary.assessmentsPassed}/{TOTAL_CATEGORIES}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {h.assessmentsLabel}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200/70 bg-white/80 px-3 py-2.5 dark:border-slate-800 dark:bg-slate-900/60">
                    <p className="text-lg font-bold text-slate-900 dark:text-white">
                      {summary.challengesCompleted}/{TOTAL_CHALLENGES}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {h.challengesLabel}
                    </p>
                  </div>
                </div>

                {summary.badges.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {summary.badges.map((badgeKey) => (
                      <span
                        key={badgeKey}
                        className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400"
                      >
                        <Award size={13} />
                        {h.badges?.[badgeKey] || badgeKey}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="w-full max-w-md">
                <div className="mb-3 flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-600 dark:text-slate-300">
                    {h.readinessLabel}
                  </span>
                  <span className="text-lg font-black text-cyan-500">
                    {summary.readinessScore}%
                  </span>
                </div>

                <div className="h-3 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-indigo-500 to-violet-500 transition-all duration-700"
                    style={{ width: `${summary.readinessScore}%` }}
                  />
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                  {(summary.videosDone > 0 ||
                    Object.keys(progressData.assessments).length > 0 ||
                    Object.keys(progressData.challenges).length > 0) && (
                    <button
                      onClick={handleReset}
                      onBlur={() => setConfirmReset(false)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium text-slate-500 transition hover:border-rose-400 hover:text-rose-500 dark:border-slate-700 dark:text-slate-400"
                    >
                      <RotateCcw size={13} />
                      {confirmReset
                        ? isHi
                          ? "पक्का? फिर क्लिक करें"
                          : "Click again to confirm"
                        : h.resetProgress}
                    </button>
                  )}

                  <Link
                    to={nextAction.to}
                    className="kavach-btn-primary group ml-auto inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition"
                  >
                    {nextAction.label}
                    <ArrowRight
                      size={16}
                      className="transition group-hover:translate-x-1"
                    />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================= */}
      {/* 6. LOCAL AI & PRIVACY PROMISE CTA */}
      {/* ========================================= */}

      <section className="border-t border-slate-200 py-16 dark:border-slate-800">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex flex-col items-start justify-between gap-8 rounded-3xl border border-indigo-500/25 bg-gradient-to-r from-[#091026] via-[#131b3a] to-[#23174a] p-8 text-white shadow-2xl lg:flex-row lg:items-center lg:p-10">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/35 bg-violet-500/15 px-3 py-1 text-xs font-bold text-violet-200">
                <Sparkles size={13} />
                {isHi
                  ? "100% निजी • कोई क्लाउड डेटा शेयरिंग नहीं"
                  : "100% LOCAL AI • ZERO DATA LEAKAGE"}
              </div>
              <h2 className="mt-4 text-2xl font-black sm:text-3xl">
                {isHi
                  ? "किसी संदेश पर शक है? अभी कवच AI से जांचें।"
                  : "Unsure about a message or call? Ask Kavach AI."}
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-300">
                {isHi
                  ? "हमारा 1.34M-पैरामीटर स्थानीय न्यूरल इंजन हिंदी और अंग्रेजी दोनों में आपके सवालों का जवाब देता है और संदिग्ध ईमेल/SMS की तुरंत जांच करता है।"
                  : "Powered by our 1.34M-parameter local neural model, Kavach answers questions in English and Hindi and inspects suspicious texts right on your machine."}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/chatbot"
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-300"
              >
                <Bot size={18} />
                {h.askAI}
              </Link>
              <Link
                to="/chatbot?tab=analyzer"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/20"
              >
                <FileSearch size={18} />
                {isHi ? "फ़िशिंग स्कैनर खोलें" : "Open Phishing Inspector"}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
