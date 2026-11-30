import { Link } from "react-router-dom";
import { Shield, PhoneCall } from "lucide-react";
import { useLanguage } from "../hooks/useLanguage";
import translations from "../data/translations";

const Footer = () => {
  const { language } = useLanguage();
  const isHindi = language === "hi";
  const t = translations[language].nav;

  return (
    <footer className="border-t border-slate-200 bg-slate-100 px-6 py-10 dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 md:flex-row md:items-center">
        <div>
          <Link to="/" className="inline-flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/10 text-cyan-500">
              <Shield size={18} />
            </span>
            <span className="text-lg font-bold text-slate-900 dark:text-white">
              Kav<span className="text-cyan-500">aCh</span>
            </span>
          </Link>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            {isHindi
              ? "कवच — साइबर सुरक्षा जागरूकता एवं स्थानीय AI प्रशिक्षण मंच"
              : "Kavach — Bilingual Cybersecurity Awareness & Local AI Training Platform"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-sm text-slate-600 dark:text-slate-400">
          <Link to="/awareness" className="transition hover:text-cyan-500">
            {t.awareness}
          </Link>
          <Link to="/challenges" className="transition hover:text-cyan-500">
            {t.challenges}
          </Link>
          <Link to="/assessment" className="transition hover:text-cyan-500">
            {t.assessment}
          </Link>
          <Link to="/chatbot" className="transition hover:text-cyan-500">
            {t.chatbot}
          </Link>
        </div>

        <div className="flex flex-col items-start gap-1 text-xs text-slate-500 md:items-end dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5 font-semibold text-amber-600 dark:text-amber-400">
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
