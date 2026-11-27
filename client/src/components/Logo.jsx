export default function Logo({ dark = false, size = 'md' }) {
  const iconSizes = {
    sm: 'w-7 h-7 rounded-lg',
    md: 'w-8 h-8 rounded-lg',
    lg: 'w-10 h-10 rounded-xl',
  };

  return (
    <div className="flex items-center gap-2.5 select-none">
      <div
        className={`${iconSizes[size] || iconSizes.md} bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center shadow-sm ring-1 ring-white/20 shrink-0`}
      >
        <svg
          className="w-4 h-4 text-white"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 7h16" />
          <path d="M4 12h10" />
          <path d="M4 17h7" />
          <circle cx="18" cy="15" r="3" />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`font-semibold tracking-tight text-[15px] ${
            dark ? 'text-white' : 'text-slate-900'
          }`}
        >
          DeskFlow
        </span>
        <span
          className={`text-[10px] font-medium tracking-wider uppercase mt-0.5 ${
            dark ? 'text-slate-400' : 'text-slate-500'
          }`}
        >
          Helpdesk
        </span>
      </div>
    </div>
  );
}
