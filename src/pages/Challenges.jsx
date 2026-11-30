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
} from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "../hooks/useLanguage";
import translations from "../data/translations";
import PhishingInboxSim from "../components/challenges/PhishingInboxSim";
import ScamBusterSim from "../components/challenges/ScamBusterSim";
import AccountShieldSim from "../components/challenges/AccountShieldSim";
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

  const challenges = [
    {
      id: "phishing-inbox",
      icon: ShieldAlert,
      title: isHi ? "फ़िशिंग पहचानें (इनबॉक्स लैब)" : "Spot the Phishing (Inbox Lab)",
      description: isHi
        ? "नकली ईमेल, स्पूफ़ किए गए डोमेन और संदिग्ध लिंक की असली इनबॉक्स सिम्युलेटर में जांच करें।"
        : "Inspect realistic mock emails for lookalike domains, Reply-To traps, and malicious links.",
      difficulty: isHi ? "आसान" : "Easy",
      isSimulator: true,
    },
    {
      id: "scam-buster",
      icon: Zap,
      title: isHi ? "स्कैम से बचें (UPI/OTP लैब)" : "Beat the Scam (UPI & OTP Lab)",
      description: isHi
        ? "UPI, QR कोड, KYC कॉल और जॉब स्कैम की वास्तविक स्थितियों में सुरक्षित निर्णय लें।"
        : "Face realistic UPI, OTP, QR code, and KYC scam situations and choose the safest action.",
      difficulty: isHi ? "मध्यम" : "Medium",
      isSimulator: true,
    },
    {
      id: "account-shield",
      icon: LockKeyhole,
      title: isHi ? "खाता सुरक्षित रखें (पासवर्ड व MFA)" : "Protect Your Account (Password & MFA)",
      description: isHi
        ? "लाइव पासफ़्रेज़ परीक्षक आज़माएं और पासकी तथा 2FA सुरक्षा निर्णय हल करें।"
        : "Test passphrases in a local strength analyzer and practice passkey & MFA defenses.",
      difficulty: isHi ? "मध्यम" : "Medium",
      isSimulator: true,
    },
    {
      id: "expert-assessment",
      icon: Brain,
      title: isHi ? "साइबर एक्सपर्ट चैलेंज (20 प्रश्न)" : "Cyber Expert Challenge (20 Questions)",
      description: isHi
        ? "सभी 11 साइबर सुरक्षा श्रेणियों से चुने गए 20 मिश्रित परिदृश्यों का पूरा परीक्षण दें।"
        : "Take the 20-question randomized mixed assessment across all 11 cyber threat domains.",
      difficulty: isHi ? "कठिन" : "Hard",
      isSimulator: false,
      to: "/assessment?mode=full",
    },
  ];

  if (activeSimulator) {
    const activeMeta = challenges.find((c) => c.id === activeSimulator);

    return (
      <div className="min-h-screen px-6 py-12">
        <div className="mx-auto max-w-4xl">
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
      {/* HEADER */}
      <section className="border-b border-slate-200 py-16 dark:border-slate-800">
        <div className="mx-auto max-w-7xl px-6">
          <p className="text-sm font-semibold uppercase tracking-widest text-cyan-500">
            {t.badge}
          </p>

          <h1 className="mt-3 text-4xl font-black sm:text-5xl">
            {t.title}
          </h1>

          <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-500 dark:text-slate-400">
            {t.subtitle}
          </p>
        </div>
      </section>

      {/* CHALLENGES */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid gap-6 md:grid-cols-2">
            {challenges.map((challenge) => {
              const Icon = challenge.icon;
              const stats = savedChallenges[challenge.id];

              return (
                <div
                  key={challenge.id}
                  className="group rounded-2xl border border-slate-200 bg-white p-7 transition hover:-translate-y-1 hover:border-cyan-400 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900/60"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
                      <Icon size={24} />
                    </div>

                    <div className="flex items-center gap-2">
                      {stats?.completed && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-500">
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

                  {challenge.isSimulator ? (
                    <button
                      onClick={() => setActiveSimulator(challenge.id)}
                      className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-cyan-500 transition group-hover:gap-3"
                    >
                      {t.start}
                      <ArrowRight size={16} />
                    </button>
                  ) : (
                    <Link
                      to={challenge.to}
                      className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-cyan-500 transition group-hover:gap-3"
                    >
                      {t.start}
                      <ArrowRight size={16} />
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
              {isHi ? "अपना परीक्षण करने के लिए तैयार हैं?" : "Ready to test yourself?"}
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
