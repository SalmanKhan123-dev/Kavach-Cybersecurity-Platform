import { Link } from "react-router-dom";
import { PhoneCall } from "lucide-react";
import { useLanguage } from "../hooks/useLanguage";
import translations from "../data/translations";
import KavachLogo from "./KavachLogo";

const Footer = () => {
  const { language } = useLanguage();
  const isHindi = language === "hi";
  const t = translations[language].nav;

  return (
    <footer className="border-t border-slate-200/80 bg-slate-100/90 px-6 py-10 dark:border-indigo-500/15 dark:bg-[#040611]">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 md:flex-row md:items-center">
        <div>
          <Link to="/" className="inline-flex items-center">
            <KavachLogo size={34} showTagline />
          </Link>
          <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400">
            {isHindi
              ? "कवच — साइबर सुरक्षा जागरूकता एवं स्थानीय AI प्रशिक्षण मंच"
              : "Kavach — Bilingual Cybersecurity Awareness & Local AI Training Platform"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-sm font-medium text-slate-600 dark:text-slate-400">
          <Link
            to="/awareness"
            className="transition hover:text-sky-600 dark:hover:text-cyan-400"
          >
            {t.awareness}
          </Link>
          <Link
            to="/challenges"
            className="transition hover:text-sky-600 dark:hover:text-cyan-400"
          >
            {t.challenges}
          </Link>
          <Link
            to="/assessment"
            className="transition hover:text-sky-600 dark:hover:text-cyan-400"
          >
            {t.assessment}
          </Link>
          <Link
            to="/chatbot"
            className="transition hover:text-violet-600 dark:hover:text-violet-400"
          >
            {t.chatbot}
          </Link>
          <Link
            to="/profile"
            className="transition hover:text-indigo-600 dark:hover:text-indigo-400"
          >
            {t.profile}
          </Link>
        </div>

        <div className="flex flex-col items-start gap-1.5 text-xs text-slate-500 md:items-end dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/25 bg-amber-500/10 px-3 py-1 font-semibold text-amber-700 dark:text-amber-300">
            <PhoneCall size={13} />
            {isHindi
              ? "साइबर अपराध हेल्पलाइन (भारत): 1930 | cybercrime.gov.in"
              : "Cybercrime Helpline (India): 1930 | cybercrime.gov.in"}
          </span>
          <span>
            {isHindi ? "सीखें • पहचानें • सुरक्षित रहें" : "Learn. Identify. Protect."}
          </span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
