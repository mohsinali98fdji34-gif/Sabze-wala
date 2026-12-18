export default function SabziLogo({ size = "md", showTagline = true, light = false }) {
  const sizes = {
    sm: { icon: "w-7 h-7", title: "text-xl", tag: "text-[10px]" },
    md: { icon: "w-8 h-8", title: "text-2xl", tag: "text-[11px]" },
    lg: { icon: "w-14 h-14", title: "text-5xl", tag: "text-base" },
  }[size] || { icon: "w-8 h-8", title: "text-2xl", tag: "text-[11px]" };

  return (
    <div className="inline-flex items-center gap-2 select-none">
      <svg
        viewBox="0 0 64 64"
        className={`${sizes.icon} shrink-0 drop-shadow-xs`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="sabziLeafGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#84cc16" />
            <stop offset="55%" stopColor="#22c55e" />
            <stop offset="100%" stopColor="#15803d" />
          </linearGradient>
        </defs>
        <path
          d="M52 10C30 10 14 22 14 42c0 6 2 10 6 12 18 0 34-14 34-36 0-3-1-6-2-8z"
          fill="url(#sabziLeafGrad)"
        />
        <path
          d="M14 52C22 39 33 28 48 18"
          fill="none"
          stroke="#ecfccb"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M28 36c2-5 6-8 11-10M23 43c5 1 10 0 14-3"
          fill="none"
          stroke="#dcfce7"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>

      <div className="leading-none">
        <div
          className={`${sizes.title} font-black tracking-tight ${
            light ? "text-white" : "text-[#14532d]"
          }`}
        >
          Sabzi
        </div>
        {showTagline && (
          <div
            className={`${sizes.tag} font-bold tracking-wide mt-0.5 ${
              light ? "text-green-100" : "text-[#16a34a]"
            }`}
          >
            Fresh &amp; Healthy
          </div>
        )}
      </div>
    </div>
  );
}
