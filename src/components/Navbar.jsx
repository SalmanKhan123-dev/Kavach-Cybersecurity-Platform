import { Link, NavLink } from "react-router-dom";
import {
  Moon,
  Sun,
  Languages,
  Menu,
  X,
  Home,
  PlayCircle,
  ShieldAlert,
  BrainCircuit,
  Bot,
  FileSearch,
  User,
  LogIn,
} from "lucide-react";
import { useState } from "react";
import { useTheme } from "../hooks/useTheme";
import { useLanguage } from "../hooks/useLanguage";
import { useAuth } from "../hooks/useAuth";
import translations from "../data/translations";
import KavachLogo from "./KavachLogo";

const Navbar = () => {
  const { theme, toggleTheme } = useTheme();
  const { language, changeLanguage } = useLanguage();
  const { user, isAuthenticated } = useAuth();

  const [menuOpen, setMenuOpen] = useState(false);

  const t = translations[language];
  const isHi = language === "hi";

  const navItems = [
    { path: "/", label: t.nav.home, icon: Home },
    { path: "/awareness", label: t.nav.awareness, icon: PlayCircle },
    { path: "/challenges", label: t.nav.challenges, icon: ShieldAlert },
    { path: "/assessment", label: t.nav.assessment, icon: BrainCircuit },
    { path: "/chatbot", label: t.nav.chatbot, icon: Bot },
  ];

  const firstName = user?.name?.split(/\s+/)[0] || "";
  const initials = (user?.name || "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("");

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl dark:border-indigo-500/15 dark:bg-[#050816]/85">
      <nav className="mx-auto max-w-7xl px-6">
        <div className="flex h-[72px] items-center justify-between gap-4">
          <Link to="/" className="shrink-0">
            <KavachLogo size={38} />
          </Link>

          {/* DESKTOP NAV */}
          <div className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/"}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm transition ${
                      isActive
                        ? "bg-gradient-to-r from-cyan-500/15 to-indigo-500/15 font-semibold text-sky-700 ring-1 ring-sky-500/20 dark:text-cyan-300 dark:ring-cyan-400/25"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900/80 dark:hover:text-white"
                    }`
                  }
                >
                  <Icon size={15} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>

          {/* ACTIONS */}
          <div className="flex items-center gap-2">
            <Link
              to="/chatbot?tab=analyzer"
              className="hidden items-center gap-1.5 rounded-xl border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-500 hover:text-white xl:inline-flex dark:text-rose-400"
            >
              <FileSearch size={14} />
              <span>{isHi ? "स्कैम जांचें" : "Scan Scam"}</span>
            </Link>

            <NavLink
              to="/profile"
              className={({ isActive }) =>
                `hidden items-center gap-2 rounded-xl border px-3.5 py-1.5 text-xs font-bold transition sm:inline-flex ${
                  isActive
                    ? "border-indigo-500/40 bg-indigo-500/15 text-indigo-700 dark:text-indigo-300"
                    : isAuthenticated
                    ? "border-slate-200 bg-slate-50 text-slate-800 hover:border-sky-400 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    : "kavach-btn-primary border-transparent"
                }`
              }
            >
              {isAuthenticated ? (
                <>
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 via-sky-500 to-indigo-600 text-[10px] font-black text-white">
                    {initials || <User size={12} />}
                  </span>
                  <span className="max-w-[90px] truncate">{firstName}</span>
                </>
              ) : (
                <>
                  <LogIn size={14} />
                  <span>{t.nav.profile}</span>
                </>
              )}
            </NavLink>

            <button
              onClick={() =>
                changeLanguage(language === "en" ? "hi" : "en")
              }
              aria-label="Switch language"
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-semibold text-slate-600 transition hover:border-cyan-400 hover:text-cyan-500 dark:border-slate-700 dark:text-slate-300"
            >
              <Languages size={15} />
              <span className="hidden sm:inline">
                {language === "en" ? "हिन्दी" : "EN"}
              </span>
            </button>

            <button
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-cyan-400 hover:text-cyan-500 dark:border-slate-700 dark:text-slate-300"
            >
              {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            <button
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle navigation menu"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 md:hidden dark:border-slate-700"
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {/* MOBILE NAV */}
        {menuOpen && (
          <div className="border-t border-slate-200 py-4 md:hidden dark:border-slate-800">
            <div className="flex flex-col gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === "/"}
                    onClick={() => setMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 rounded-lg px-4 py-3 text-sm ${
                        isActive
                          ? "bg-cyan-500/10 font-semibold text-cyan-500"
                          : "text-slate-600 dark:text-slate-400"
                      }`
                    }
                  >
                    <Icon size={16} />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}

              <NavLink
                to="/profile"
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded-lg px-4 py-3 text-sm font-semibold ${
                    isActive
                      ? "bg-cyan-500/10 text-cyan-500"
                      : "text-slate-700 dark:text-slate-300"
                  }`
                }
              >
                <User size={16} />
                <span>
                  {isAuthenticated
                    ? `${user.name} (${isHi ? "प्रोफाइल" : "Profile"})`
                    : t.nav.profile}
                </span>
              </NavLink>

              <Link
                to="/chatbot?tab=analyzer"
                onClick={() => setMenuOpen(false)}
                className="mt-1 flex items-center gap-2.5 rounded-lg bg-cyan-500/10 px-4 py-3 text-sm font-semibold text-cyan-600 dark:text-cyan-400"
              >
                <FileSearch size={16} />
                <span>
                  {isHi
                    ? "संदिग्ध संदेश स्कैन करें"
                    : "Scan Suspicious Message"}
                </span>
              </Link>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};

export default Navbar;
