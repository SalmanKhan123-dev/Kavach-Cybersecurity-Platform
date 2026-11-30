import { useEffect, useState } from "react";
import {
  ShieldAlert,
  ArrowLeft,
  ArrowRight,
  Target,
  Zap,
  Brain,
  LockKeyhole,
  CheckCircle2,
  ScanLine,
  Radar,
  Trophy,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "../hooks/useLanguage";
import translations from "../data/translations";
import { CHALLENGE_SIMULATORS_LIST } from "../data/challenges";
import PhishingInboxSim from "../components/challenges/PhishingInboxSim";
import ScamBusterSim from "../components/challenges/ScamBusterSim";
import AccountShieldSim from "../components/challenges/AccountShieldSim";
import UrlQrDetectiveSim from "../components/challenges/UrlQrDetectiveSim";
import ThreatBlitzSim from "../components/challenges/ThreatBlitzSim";
import {
  PROGRESS_EVENT,
  readProgress,
  recordChallengeResult,
} from "../utils/progressStorage";

const Challenges = () => {
  const { language } = useLanguage();
  const isHi = language === "hi";
  const t = translations[language].challenges;

  const [activeSimulator, setActiveSimulator] = useState(null);
  const [difficultyFilter, setDifficultyFilter] = useState("All");
  const [savedChallenges, setSavedChallenges] = useState(
    () => readProgress().challenges
  );

  useEffect(() => {
    const sync = () => setSavedChallenges(readProgress().challenges);
    window.addEventListener("storage", sync);
    window.addEventListener(PROGRESS_EVENT, sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(PROGRESS_EVENT, sync);
    };
  }, []);

  const handleSimulatorComplete = (challengeId, score, total) => {
    const next = recordChallengeResult(challengeId, score, total);
    setSavedChallenges(next.challenges);
  };

  const completedCount = CHALLENGE_SIMULATORS_LIST.filter(
    (sim) => savedChallenges[sim.id]?.completed
  ).length;
  const totalSimulators = CHALLENGE_SIMULATORS_LIST.length;

  const rankLabel =
    completedCount >= 5
      ? isHi
        ? "साइबर सेंटिनल"
        : "Cyber Sentinel"
      : completedCount >= 3
      ? isHi
        ? "डिजिटल रक्षक"
        : "Digital Defender"
      : completedCount >= 1
      ? isHi
        ? "थ्रेट स्काउट"
        : "Threat Scout"
      : isHi
      ? "शुरुआती प्रशिक्षु"
      : "Cyber Rookie";

  const challenges = [
    {
      id: "live-threat-radar",
      icon: Radar,
      diffKey: "Medium",
      isLiveAnimated: true,
      title: isHi
        ? "45-सेकंड लाइव थ्रेट रडार ब्लिट्ज़"
        : "45s Live Threat Radar Blitz",
      description: isHi
        ? "तेज़ रफ़्तार लाइव रडार पर आने वाले 8 संदेशों, Wi-Fi पॉप-अप और USB जाल को समय समाप्त होने से पहले ब्लॉक करें!"
        : "Fast-paced animated threat triage! Block real attacks and allow safe alerts in 45 seconds with 3 Shield Hearts.",
      duration: isHi ? "45 सेकंड • 8 अलर्ट" : "45 secs • 8 Live Alerts",
      highlights: isHi
        ? ["कॉम्बो मल्टीप्लायर (1x–3x XP)", "एनिमेटेड रडार व शील्ड लाइफ"]
        : ["Combo streak multipliers (1x–3x)", "Animated radar & 3 Shield Hearts"],
      difficulty: isHi ? "मध्यम" : "Medium",
      isSimulator: true,
    },
    {
      id: "url-detective",
      icon: ScanLine,
      diffKey: "Medium",
      isLiveAnimated: true,
      title: isHi
        ? "URL और QR कोड एक्स-रे लैब"
        : "URL & QR X-Ray Detective",
      description: isHi
        ? "एनिमेटेड एक्स-रे स्कैनर से नकली सबडोमेन, Punycode होमोग्राफ़ और बदले हुए QR स्टिकर की जांच करें।"
        : "Use an animated X-Ray beam to expose subdomain spoofing, Punycode traps, and tampered QR stickers.",
      duration: isHi ? "~3 मिनट • 5 केस" : "~3 mins • 5 Cases",
      highlights: isHi
        ? ["रूट डोमेन बनाम सबडोमेन एक्स-रे", "पार्किंग/दुकान QR धोखाधड़ी जांच"]
        : ["Root domain vs subdomain X-Ray", "Tampered QR sticker forensics"],
      difficulty: isHi ? "मध्यम" : "Medium",
      isSimulator: true,
    },
    {
      id: "phishing-inbox",
      icon: ShieldAlert,
      diffKey: "Easy",
      title: isHi
        ? "फ़िशिंग पहचानें (इनबॉक्स लैब)"
        : "Spot the Phishing (Inbox Lab)",
      description: isHi
        ? "नकली ईमेल, स्पूफ़ किए गए डोमेन और संदिग्ध लिंक की असली इनबॉक्स सिम्युलेटर में जांच करें।"
        : "Inspect realistic mock emails with an animated header scanner for lookalike domains and malicious links.",
      duration: isHi ? "~3 मिनट • 5 ईमेल" : "~3 mins • 5 Emails",
      highlights: isHi
        ? ["हेडर स्कैनर व Reply-To जांच", "लिंक गंतव्य (URL) की पहचान"]
        : ["Animated header & Reply-To scan", "Real URL vs display text inspection"],
      difficulty: isHi ? "आसान" : "Easy",
      isSimulator: true,
    },
    {
      id: "scam-buster",
      icon: Zap,
      diffKey: "Medium",
      title: isHi
        ? "स्कैम से बचें (UPI/OTP लैब)"
        : "Beat the Scam (UPI & OTP Lab)",
      description: isHi
        ? "25-सेकंड दबाव टाइमर के साथ UPI, QR कोड, KYC कॉल और जॉब स्कैम की स्थितियों में सुरक्षित निर्णय लें।"
        : "Face realistic UPI, OTP, QR, and KYC scams under an optional 25s pressure clock.",
      duration: isHi ? "~3 मिनट • 5 केस" : "~3 mins • 5 Scenarios",
      highlights: isHi
        ? ["UPI PIN व QR रिफंड नियम", "प्रेशर टाइमर (पॉज़ विकल्प सहित)"]
        : ["UPI PIN & QR refund safety rules", "25s pressure timer (toggleable)"],
      difficulty: isHi ? "मध्यम" : "Medium",
      isSimulator: true,
    },
    {
      id: "account-shield",
      icon: LockKeyhole,
      diffKey: "Medium",
      title: isHi
        ? "खाता सुरक्षित रखें (पासवर्ड व MFA)"
        : "Protect Your Account (Password & MFA)",
      description: isHi
        ? "लाइव क्रैक-टाइम मीटर के साथ पासफ़्रेज़ आज़माएं और पासकी तथा 2FA सुरक्षा निर्णय हल करें।"
        : "Test passphrases with a live crack-resistance meter and practice passkey & MFA defenses.",
      duration: isHi ? "~3 मिनट • 2 लैब" : "~3 mins • 2 Labs",
      highlights: isHi
        ? ["ऑफ़लाइन क्रैक-टाइम व मजबूती मीटर", "MFA फ़टीग व पासकी सुरक्षा"]
        : ["Live crack-resistance meter", "MFA fatigue & passkey security"],
      difficulty: isHi ? "मध्यम" : "Medium",
      isSimulator: true,
    },
    {
      id: "expert-assessment",
      icon: Brain,
      diffKey: "Hard",
      title: isHi
        ? "साइबर एक्सपर्ट चैलेंज (20 प्रश्न)"
        : "Cyber Expert Challenge (20 Questions)",
      description: isHi
        ? "सभी 11 साइबर सुरक्षा श्रेणियों से चुने गए 20 मिश्रित परिदृश्यों का पूरा परीक्षण दें।"
        : "Take the 20-question randomized mixed assessment across all 11 cyber threat domains.",
      duration: isHi ? "~7 मिनट • 20 प्रश्न" : "~7 mins • 20 Questions",
      highlights: isHi
        ? ["11 श्रेणियों से रैंडम प्रश्न", "अंत में विस्तृत समीक्षा रिपोर्ट"]
        : ["Randomized across all 11 domains", "Full post-quiz answer review"],
      difficulty: isHi ? "कठिन" : "Hard",
      isSimulator: false,
      to: "/assessment?mode=full",
    },
  ];

  const CHALLENGE_ACCENTS = {
    "live-threat-radar": {
      icon: "bg-rose-500/12 text-rose-500",
      card: "hover:border-rose-400/70 hover:shadow-rose-500/10",
      btn: "bg-rose-500/10 text-rose-600 hover:bg-rose-500 hover:text-white dark:text-rose-400",
    },
    "url-detective": {
      icon: "bg-violet-500/12 text-violet-500",
      card: "hover:border-violet-400/70 hover:shadow-violet-500/10",
      btn: "bg-violet-500/10 text-violet-600 hover:bg-violet-500 hover:text-white dark:text-violet-400",
    },
    "phishing-inbox": {
      icon: "bg-sky-500/12 text-sky-500",
      card: "hover:border-sky-400/70 hover:shadow-sky-500/10",
      btn: "bg-sky-500/10 text-sky-700 hover:bg-sky-500 hover:text-white dark:text-sky-400",
    },
    "scam-buster": {
      icon: "bg-amber-500/12 text-amber-500",
      card: "hover:border-amber-400/70 hover:shadow-amber-500/10",
      btn: "bg-amber-500/10 text-amber-700 hover:bg-amber-500 hover:text-slate-950 dark:text-amber-400",
    },
    "account-shield": {
      icon: "bg-emerald-500/12 text-emerald-500",
      card: "hover:border-emerald-400/70 hover:shadow-emerald-500/10",
      btn: "bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500 hover:text-white dark:text-emerald-400",
    },
    "expert-assessment": {
      icon: "bg-indigo-500/12 text-indigo-500",
      card: "hover:border-indigo-400/70 hover:shadow-indigo-500/10",
      btn: "kavach-btn-primary",
    },
  };

  const visibleChallenges =
    difficultyFilter === "All"
      ? challenges
      : challenges.filter((c) => c.diffKey === difficultyFilter);

  if (activeSimulator) {
    const activeMeta = challenges.find((c) => c.id === activeSimulator);

    return (
      <div className="min-h-screen px-6 py-12">
        <div className="animate-kavach-pop mx-auto max-w-4xl">
          <button
            onClick={() => setActiveSimulator(null)}
            className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-cyan-500 dark:text-slate-400"
          >
            <ArrowLeft size={16} />
            {isHi ? "सभी चुनौतियों पर वापस जाएं" : "Back to All Challenges"}
          </button>

          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-cyan-500">
              {t.badge}
            </p>
            <h1 className="mt-2 text-3xl font-black">{activeMeta?.title}</h1>
          </div>

          {activeSimulator === "live-threat-radar" && (
            <ThreatBlitzSim onComplete={handleSimulatorComplete} />
          )}
          {activeSimulator === "url-detective" && (
            <UrlQrDetectiveSim onComplete={handleSimulatorComplete} />
          )}
          {activeSimulator === "phishing-inbox" && (
            <PhishingInboxSim onComplete={handleSimulatorComplete} />
          )}
          {activeSimulator === "scam-buster" && (
            <ScamBusterSim onComplete={handleSimulatorComplete} />
          )}
          {activeSimulator === "account-shield" && (
            <AccountShieldSim onComplete={handleSimulatorComplete} />
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* HEADER + GAMIFIED ARENA SUMMARY */}
      <section className="cyber-grid-bg border-b border-slate-200 py-14 dark:border-slate-800">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-sm font-semibold uppercase tracking-widest text-cyan-500">
                {t.badge}
              </p>

              <h1 className="mt-3 text-4xl font-black sm:text-5xl">
                {t.title}
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg dark:text-slate-400">
                {t.subtitle}
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-cyan-500/25 bg-white/90 p-6 shadow-xl backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-500/10 text-cyan-500">
                      <Trophy size={24} />
                    </div>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-500">
                        {isHi ? "आपका एरिना रैंक" : "YOUR ARENA RANK"}
                      </p>
                      <p className="text-lg font-black">{rankLabel}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-black text-cyan-500">
                      {completedCount}/{totalSimulators}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {isHi ? "लैब पूर्ण" : "Labs Cleared"}
                    </p>
                  </div>
                </div>

                <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-700"
                    style={{
                      width: `${Math.round(
                        (completedCount / totalSimulators) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* DIFFICULTY FILTER */}
          <div className="mt-8 flex flex-wrap items-center gap-2">
            {[
              { key: "All", label: isHi ? "सभी (6)" : "All (6)" },
              { key: "Easy", label: isHi ? "आसान" : "Easy" },
              { key: "Medium", label: isHi ? "मध्यम" : "Medium" },
              { key: "Hard", label: isHi ? "कठिन" : "Hard" },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setDifficultyFilter(tab.key)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                  difficultyFilter === tab.key
                    ? "bg-cyan-500 text-slate-950"
                    : "border border-slate-200 bg-white text-slate-600 hover:border-cyan-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* CHALLENGES GRID */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visibleChallenges.map((challenge) => {
              const Icon = challenge.icon;
              const stats = savedChallenges[challenge.id];
              const accent = CHALLENGE_ACCENTS[challenge.id] || CHALLENGE_ACCENTS["phishing-inbox"];

              return (
                <div
                  key={challenge.id}
                  className={`group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-7 transition duration-300 hover:-translate-y-1.5 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900/70 ${accent.card}`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className={`relative flex h-12 w-12 items-center justify-center rounded-xl transition group-hover:scale-110 ${accent.icon}`}>
                        <Icon size={24} />
                      </div>

                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        {challenge.isLiveAnimated && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-violet-500/12 px-2.5 py-1 text-[11px] font-bold text-violet-600 dark:text-violet-400">
                            <Sparkles size={11} />
                            {isHi ? "नया • लाइव" : "New • Interactive"}
                          </span>
                        )}
                        {stats?.completed && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                            <CheckCircle2 size={13} />
                            {stats.bestPercentage}%
                          </span>
                        )}
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-500 dark:bg-slate-800">
                          {challenge.difficulty}
                        </span>
                      </div>
                    </div>

                    <h2 className="mt-6 text-xl font-bold">{challenge.title}</h2>

                    <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
                      {challenge.description}
                    </p>

                    <div className="mt-4 space-y-1.5 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-600 dark:bg-slate-950/70 dark:text-slate-400">
                      <p className="font-semibold text-sky-600 dark:text-cyan-400">
                        {challenge.duration}
                      </p>
                      {challenge.highlights.map((item, idx) => (
                        <p key={idx}>• {item}</p>
                      ))}
                    </div>
                  </div>

                  {challenge.isSimulator ? (
                    <button
                      onClick={() => setActiveSimulator(challenge.id)}
                      className={`mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition ${accent.btn}`}
                    >
                      {t.start}
                      <ArrowRight
                        size={16}
                        className="transition group-hover:translate-x-1"
                      />
                    </button>
                  ) : (
                    <Link
                      to={challenge.to}
                      className={`mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition ${accent.btn}`}
                    >
                      {t.start}
                      <ArrowRight
                        size={16}
                        className="transition group-hover:translate-x-1"
                      />
                    </Link>
                  )}
                </div>
              );
            })}
          </div>

          {/* CTA */}
          <div className="mt-12 rounded-3xl border border-cyan-500/20 bg-cyan-500/5 p-8 text-center">
            <Target size={36} className="mx-auto text-cyan-400" />

            <h2 className="mt-4 text-2xl font-bold">
              {isHi
                ? "अपना परीक्षण करने के लिए तैयार हैं?"
                : "Ready to test yourself?"}
            </h2>

            <p className="mx-auto mt-2 max-w-xl text-sm text-slate-500 dark:text-slate-400">
              {isHi
                ? "सभी 11 श्रेणियों से चुने गए 20 प्रश्नों का पूर्ण साइबर सुरक्षा मूल्यांकन दें और अपनी तैयारी जानें।"
                : "Take the mixed cybersecurity assessment and find out how prepared you are against common online scams."}
            </p>

            <Link
              to="/assessment?mode=full"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-6 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400"
            >
              {t.fullAssessment}
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Challenges;
