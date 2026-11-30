import { useId } from "react";

const KavachLogo = ({ size = 38, showTagline = false }) => {
  const uid = useId().replace(/:/g, "");
  const gradMain = `kavach-grad-${uid}`;
  const gradCore = `kavach-core-${uid}`;
  const gradCheck = `kavach-check-${uid}`;

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 drop-shadow-[0_4px_10px_rgba(14,165,233,0.28)]"
      >
        <defs>
          <linearGradient
            id={gradMain}
            x1="6"
            y1="4"
            x2="42"
            y2="44"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#22D3EE" />
            <stop offset="50%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#6366F1" />
          </linearGradient>
          <linearGradient
            id={gradCore}
            x1="14"
            y1="8"
            x2="36"
            y2="40"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#091026" />
            <stop offset="100%" stopColor="#172554" />
          </linearGradient>
          <linearGradient
            id={gradCheck}
            x1="17"
            y1="18"
            x2="31"
            y2="29"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="55%" stopColor="#22D3EE" />
            <stop offset="100%" stopColor="#60A5FA" />
          </linearGradient>
        </defs>

        <path
          d="M24 3.5L40.5 9.8V22.4C40.5 32.9 33.4 41.4 24 44.5C14.6 41.4 7.5 32.9 7.5 22.4V9.8L24 3.5Z"
          fill={`url(#${gradMain})`}
        />
        <path
          d="M24 7L37.2 12V22.2C37.2 30.8 31.5 37.8 24 40.6C16.5 37.8 10.8 30.8 10.8 22.2V12L24 7Z"
          fill={`url(#${gradCore})`}
        />
        <path
          d="M24 7L37.2 12V14.8L24 9.8L10.8 14.8V12L24 7Z"
          fill="#38BDF8"
          fillOpacity="0.25"
        />
        <path
          d="M17.5 23.8L21.8 28.1L30.8 18.8"
          stroke={`url(#${gradCheck})`}
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="24" cy="14.5" r="2" fill="#818CF8" />
      </svg>

      <span className="flex flex-col leading-none">
        <span className="text-lg font-black tracking-tight text-slate-900 dark:text-white">
          Kav
          <span className="bg-gradient-to-r from-cyan-500 via-sky-500 to-indigo-500 bg-clip-text text-transparent">
            ach
          </span>
        </span>
        {showTagline && (
          <span className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.18em] text-indigo-600 dark:text-cyan-400">
            कवच • Cyber Armor
          </span>
        )}
      </span>
    </span>
  );
};

export default KavachLogo;
