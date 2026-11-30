import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  User,
  LogIn,
  UserPlus,
  LogOut,
  ShieldCheck,
  Award,
  Download,
  Pencil,
  Check,
  X,
  Eye,
  EyeOff,
  Sparkles,
  ArrowRight,
  Lock,
  PlayCircle,
  BrainCircuit,
  ShieldAlert,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useLanguage } from "../hooks/useLanguage";
import translations from "../data/translations";
import videos from "../data/videos";
import { assessmentTopicsList } from "../data/homeContent";
import { CHALLENGE_SIMULATORS_LIST } from "../data/challenges";
import {
  PROGRESS_EVENT,
  computeReadinessSummary,
  readProgress,
} from "../utils/progressStorage";

const AUTH_ERRORS = {
  invalid_name: {
    en: "Please enter a name with at least 2 characters.",
    hi: "कृपया कम से कम 2 अक्षरों का नाम दर्ज करें।",
  },
  invalid_email: {
    en: "Please enter a valid email address.",
    hi: "कृपया एक मान्य ईमेल पता दर्ज करें।",
  },
  weak_password: {
    en: "Password must be at least 6 characters long.",
    hi: "पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।",
  },
  email_exists: {
    en: "An account with this email already exists on this browser. Please sign in.",
    hi: "इस ब्राउज़र पर इस ईमेल से खाता पहले से मौजूद है। कृपया साइन इन करें।",
  },
  missing_credentials: {
    en: "Please enter both email and password.",
    hi: "कृपया ईमेल और पासवर्ड दोनों दर्ज करें।",
  },
  invalid_credentials: {
    en: "Incorrect email or password.",
    hi: "ईमेल या पासवर्ड गलत है।",
  },
};

const ROLE_OPTIONS = [
  { value: "Student", en: "Student", hi: "छात्र" },
  { value: "Professional", en: "Working Professional", hi: "कार्यरत पेशेवर" },
  { value: "Parent", en: "Parent / Family", hi: "अभिभावक / परिवार" },
  { value: "Educator", en: "Educator / Trainer", hi: "शिक्षक / प्रशिक्षक" },
];

const SIMULATOR_CARDS = CHALLENGE_SIMULATORS_LIST;

const ALL_BADGES = [
  "first-lesson",
  "video-master",
  "quiz-starter",
  "cyber-defender",
  "scam-buster",
];

const Profile = () => {
  const { user, isAuthenticated, signIn, signUp, signInDemo, updateProfile, signOut } =
    useAuth();
  const { language } = useLanguage();
  const isHi = language === "hi";
  const h = translations[language].home;

  const [authMode, setAuthMode] = useState("login"); // 'login' | 'signup'
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Student");
  const [goal, setGoal] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorCode, setErrorCode] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Edit profile state
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editRole, setEditRole] = useState("Student");
  const [editGoal, setEditGoal] = useState("");

  const [progressData, setProgressData] = useState(() => readProgress());

  useEffect(() => {
    const sync = () => setProgressData(readProgress());
    window.addEventListener("storage", sync);
    window.addEventListener(PROGRESS_EVENT, sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(PROGRESS_EVENT, sync);
    };
  }, []);

  const totalVideos = videos.length;
  const summary = computeReadinessSummary(progressData, {
    totalVideos,
    totalCategories: assessmentTopicsList.length,
    totalChallenges: SIMULATOR_CARDS.length,
  });

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setErrorCode("");
    setSubmitting(true);

    try {
      const res =
        authMode === "login"
          ? await signIn({ email, password })
          : await signUp({ name, email, password, role, goal });

      if (!res.ok) {
        setErrorCode(res.errorCode || "invalid_credentials");
      } else {
        setPassword("");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const startEditing = () => {
    if (!user) return;
    setEditName(user.name);
    setEditRole(user.role || "Student");
    setEditGoal(user.goal || "");
    setEditing(true);
  };

  const saveEdit = () => {
    const res = updateProfile({ name: editName, role: editRole, goal: editGoal });
    if (res.ok) {
      setEditing(false);
    }
  };

  const handleExportProgress = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      platform: "Kavach Cybersecurity Platform",
      user,
      readinessSummary: summary,
      progress: progressData,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `kavach-profile-${(user?.name || "learner")
      .toLowerCase()
      .replace(/\s+/g, "-")}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  /* ========================================================= */
  /* LOGGED OUT VIEW (SIGN IN / CREATE LOCAL PROFILE) */
  /* ========================================================= */
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen px-6 py-14">
        <div className="mx-auto grid max-w-5xl items-stretch gap-8 lg:grid-cols-12">
          {/* LEFT INFO PANEL */}
          <div className="flex flex-col justify-between rounded-3xl border border-cyan-500/20 bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950 p-8 text-white shadow-xl lg:col-span-5">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs font-bold text-cyan-300">
                <Lock size={13} />
                {isHi ? "100% स्थानीय एवं निजी प्रोफाइल" : "100% LOCAL & PRIVATE PROFILE"}
              </div>

              <h1 className="mt-5 text-3xl font-black leading-tight">
                {isHi
                  ? "अपना कवच सुरक्षा प्रोफाइल बनाएं"
                  : "Save your Kavach learning journey"}
              </h1>

              <p className="mt-3 text-sm leading-6 text-slate-300">
                {isHi
                  ? "लॉगिन करके अपने वीडियो पाठ, 11 विषय मूल्यांकन स्कोर, स्कैम सिम्युलेटर रिकॉर्ड और बैज सुरक्षित रखें।"
                  : "Sign in to track your lesson progress, 11 topic assessment scores, interactive simulator results, and security badges."}
              </p>

              <ul className="mt-6 space-y-3 text-sm text-slate-200">
                <li className="flex items-start gap-2.5">
                  <ShieldCheck size={17} className="mt-0.5 shrink-0 text-cyan-400" />
                  <span>
                    {isHi
                      ? "कोई क्लाउड सर्वर नहीं—डेटा केवल आपके ब्राउज़र में SHA-256 हैश सुरक्षा के साथ सेव रहता है।"
                      : "Zero cloud tracking—stored strictly in your browser with salted SHA-256 passcodes."}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Award size={17} className="mt-0.5 shrink-0 text-cyan-400" />
                  <span>
                    {isHi
                      ? "अतिथि मोड में पूरी की गई प्रगति साइन-इन करते ही अपने आप जुड़ जाएगी।"
                      : "Any lessons or quizzes you already finished as a guest are automatically preserved."}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Download size={17} className="mt-0.5 shrink-0 text-cyan-400" />
                  <span>
                    {isHi
                      ? "कभी भी अपनी पूरी प्रशिक्षण रिपोर्ट JSON में डाउनलोड करें।"
                      : "Export your complete readiness report anytime."}
                  </span>
                </li>
              </ul>
            </div>

            <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs font-semibold text-cyan-300">
                {isHi ? "त्वरित परीक्षण चाहते हैं?" : "Want to try immediately?"}
              </p>
              <button
                type="button"
                onClick={signInDemo}
                className="mt-2.5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-cyan-300"
              >
                <Sparkles size={16} />
                {isHi ? "डेमो प्रोफाइल से लॉगिन करें" : "Continue with Demo Profile"}
              </button>
            </div>
          </div>

          {/* RIGHT AUTH FORM */}
          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xl dark:border-slate-800 dark:bg-slate-900/70 lg:col-span-7">
            <div className="mb-6 flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-950">
              <button
                type="button"
                onClick={() => {
                  setAuthMode("login");
                  setErrorCode("");
                }}
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-bold transition ${
                  authMode === "login"
                    ? "bg-white text-cyan-600 shadow-sm dark:bg-slate-800 dark:text-cyan-400"
                    : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <LogIn size={16} />
                {isHi ? "साइन इन" : "Sign In"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode("signup");
                  setErrorCode("");
                }}
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-bold transition ${
                  authMode === "signup"
                    ? "bg-white text-cyan-600 shadow-sm dark:bg-slate-800 dark:text-cyan-400"
                    : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <UserPlus size={16} />
                {isHi ? "नया खाता बनाएं" : "Create Account"}
              </button>
            </div>

            {errorCode && (
              <div className="mb-5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-600 dark:text-rose-300">
                {AUTH_ERRORS[errorCode]?.[language] || errorCode}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {authMode === "signup" && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {isHi ? "पूरा नाम" : "Full Name"}
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={isHi ? "जैसे: राहुल शर्मा" : "e.g., Aarav Sharma"}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-cyan-400 dark:border-slate-800 dark:bg-slate-950"
                  />
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {isHi ? "ईमेल पता" : "Email Address"}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-cyan-400 dark:border-slate-800 dark:bg-slate-950"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {isHi ? "पासवर्ड (कम से कम 6 अक्षर)" : "Password (min 6 characters)"}
                </label>
                <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 px-4 dark:border-slate-800 dark:bg-slate-950">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-transparent py-3 text-sm outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label="Toggle password visibility"
                    className="text-slate-400 hover:text-cyan-500"
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              {authMode === "signup" && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {isHi ? "भूमिका" : "Profile Role"}
                    </label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-cyan-400 dark:border-slate-800 dark:bg-slate-950"
                    >
                      {ROLE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt[language]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {isHi ? "सीखने का लक्ष्य (वैकल्पिक)" : "Safety Goal (Optional)"}
                    </label>
                    <input
                      type="text"
                      value={goal}
                      onChange={(e) => setGoal(e.target.value)}
                      placeholder={
                        isHi ? "जैसे: UPI और फ़िशिंग सुरक्षा" : "e.g., Master phishing defense"
                      }
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-cyan-400 dark:border-slate-800 dark:bg-slate-950"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 px-6 py-3.5 text-sm font-bold text-slate-950 transition hover:bg-cyan-400 disabled:opacity-50"
              >
                {authMode === "login" ? <LogIn size={17} /> : <UserPlus size={17} />}
                <span>
                  {authMode === "login"
                    ? isHi
                      ? "साइन इन करें"
                      : "Sign In to Kavach"
                    : isHi
                    ? "प्रोफाइल बनाएं"
                    : "Create Local Profile"}
                </span>
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  /* ========================================================= */
  /* LOGGED IN PROFILE DASHBOARD */
  /* ========================================================= */
  const initials = user.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("");

  const roleLabel =
    ROLE_OPTIONS.find((r) => r.value === user.role)?.[language] || user.role;

  return (
    <div className="min-h-screen px-6 py-12">
      <div className="mx-auto max-w-6xl space-y-8">
        {/* PROFILE HEADER CARD */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-lg sm:p-8 dark:border-slate-800 dark:bg-slate-900/70">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="flex items-start gap-4 sm:items-center">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 text-xl font-black text-slate-950 shadow-lg shadow-cyan-500/20">
                {initials || <User size={28} />}
              </div>

              {editing ? (
                <div className="space-y-2.5">
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-sm font-semibold outline-none focus:border-cyan-400 dark:border-slate-700 dark:bg-slate-950"
                    />
                    <select
                      value={editRole}
                      onChange={(e) => setEditRole(e.target.value)}
                      className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-sm outline-none focus:border-cyan-400 dark:border-slate-700 dark:bg-slate-950"
                    >
                      {ROLE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt[language]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <input
                    type="text"
                    value={editGoal}
                    onChange={(e) => setEditGoal(e.target.value)}
                    placeholder={isHi ? "आपका लक्ष्य..." : "Your learning goal..."}
                    className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs outline-none focus:border-cyan-400 dark:border-slate-700 dark:bg-slate-950"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={saveEdit}
                      className="inline-flex items-center gap-1 rounded-lg bg-cyan-500 px-3 py-1 text-xs font-bold text-slate-950"
                    >
                      <Check size={13} />
                      {isHi ? "सहेजें" : "Save"}
                    </button>
                    <button
                      onClick={() => setEditing(false)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1 text-xs dark:border-slate-700"
                    >
                      <X size={13} />
                      {isHi ? "रद्द करें" : "Cancel"}
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-2xl font-black sm:text-3xl">
                      {user.name}
                    </h1>
                    <span className="rounded-full bg-cyan-500/10 px-3 py-0.5 text-xs font-semibold text-cyan-600 dark:text-cyan-400">
                      {roleLabel}
                    </span>
                    {user.isDemo && (
                      <span className="rounded-full bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                        Demo
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    {user.email}
                  </p>
                  {user.goal && (
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                      🎯 {user.goal}
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {!editing && (
                <button
                  onClick={startEditing}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold transition hover:border-cyan-400 dark:border-slate-700"
                >
                  <Pencil size={14} />
                  {isHi ? "प्रोफाइल संपादित करें" : "Edit Profile"}
                </button>
              )}
              <button
                onClick={handleExportProgress}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold transition hover:border-cyan-400 dark:border-slate-700"
              >
                <Download size={14} />
                {isHi ? "रिपोर्ट डाउनलोड" : "Export JSON"}
              </button>
              <button
                onClick={signOut}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-500 hover:text-white dark:text-rose-400"
              >
                <LogOut size={14} />
                {isHi ? "साइन आउट" : "Sign Out"}
              </button>
            </div>
          </div>

          {/* OVERALL READINESS METRICS */}
          <div className="mt-8 grid gap-4 border-t border-slate-200 pt-6 sm:grid-cols-4 dark:border-slate-800">
            <div className="rounded-2xl bg-cyan-500/10 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                {h.readinessLabel}
              </p>
              <p className="mt-1 text-3xl font-black text-cyan-500">
                {summary.readinessScore}%
              </p>
            </div>
            <Link
              to="/awareness"
              className="rounded-2xl border border-slate-200 bg-slate-50 p-4 transition hover:border-cyan-400 dark:border-slate-800 dark:bg-slate-950"
            >
              <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                <PlayCircle size={14} />
                {h.videosLabel}
              </p>
              <p className="mt-1 text-2xl font-bold">
                {summary.videosDone}/{totalVideos}
              </p>
            </Link>
            <Link
              to="/assessment"
              className="rounded-2xl border border-slate-200 bg-slate-50 p-4 transition hover:border-cyan-400 dark:border-slate-800 dark:bg-slate-950"
            >
              <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                <BrainCircuit size={14} />
                {h.assessmentsLabel}
              </p>
              <p className="mt-1 text-2xl font-bold">
                {summary.assessmentsPassed}/{assessmentTopicsList.length}
              </p>
            </Link>
            <Link
              to="/challenges"
              className="rounded-2xl border border-slate-200 bg-slate-50 p-4 transition hover:border-cyan-400 dark:border-slate-800 dark:bg-slate-950"
            >
              <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                <ShieldAlert size={14} />
                {h.challengesLabel}
              </p>
              <p className="mt-1 text-2xl font-bold">
                {summary.challengesCompleted}/{SIMULATOR_CARDS.length}
              </p>
            </Link>
          </div>
        </div>

        {/* BADGES & SIMULATORS */}
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <Award size={20} className="text-cyan-500" />
              {isHi ? "सुरक्षा बैज" : "Security Badges"} ({summary.badges.length}/
              {ALL_BADGES.length})
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {ALL_BADGES.map((badgeKey) => {
                const unlocked = summary.badges.includes(badgeKey);
                return (
                  <div
                    key={badgeKey}
                    className={`flex items-center gap-3 rounded-2xl border p-3.5 text-sm ${
                      unlocked
                        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                        : "border-slate-200 bg-slate-50 text-slate-400 opacity-75 dark:border-slate-800 dark:bg-slate-950"
                    }`}
                  >
                    <Award size={18} className="shrink-0" />
                    <span className="font-semibold">
                      {h.badges?.[badgeKey] || badgeKey}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">
                {isHi ? "स्कैम सिम्युलेटर रिकॉर्ड" : "Interactive Lab Scores"}
              </h2>
              <Link
                to="/challenges"
                className="text-xs font-semibold text-cyan-500 hover:underline"
              >
                {isHi ? "लैब खोलें →" : "Open Labs →"}
              </Link>
            </div>
            <div className="mt-4 space-y-3">
              {SIMULATOR_CARDS.map((sim) => {
                const entry = progressData.challenges[sim.id];
                return (
                  <div
                    key={sim.id}
                    className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm dark:border-slate-800 dark:bg-slate-950"
                  >
                    <span className="font-semibold">{sim[language]}</span>
                    {entry ? (
                      <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-500">
                        {entry.bestScore}/{entry.total} ({entry.bestPercentage}%)
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">
                        {isHi ? "अभी शुरू नहीं" : "Not attempted"}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* 11-TOPIC ASSESSMENT MASTERY */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold">
              {isHi
                ? "11 साइबर सुरक्षा विषयों की प्रगति"
                : "11-Domain Assessment Mastery"}
            </h2>
            <Link
              to="/assessment?mode=full"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-500 hover:underline"
            >
              {isHi ? "20-प्रश्नों की मिश्रित परीक्षा दें" : "Take 20-Question Mixed Test"}
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {assessmentTopicsList.map((topic) => {
              const stat = progressData.assessments[topic.id];
              return (
                <Link
                  key={topic.id}
                  to={`/assessment?category=${topic.id}`}
                  className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm transition hover:border-cyan-400 dark:border-slate-800 dark:bg-slate-950"
                >
                  <span className="font-semibold">{topic.name[language]}</span>
                  {stat ? (
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        stat.bestPercentage >= 80
                          ? "bg-emerald-500/10 text-emerald-500"
                          : stat.bestPercentage >= 60
                          ? "bg-cyan-500/10 text-cyan-500"
                          : "bg-amber-500/10 text-amber-500"
                      }`}
                    >
                      {stat.bestPercentage}%
                    </span>
                  ) : (
                    <span className="text-xs text-slate-400">
                      {isHi ? "शुरू करें →" : "Start →"}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
