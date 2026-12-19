type ValidationLoadingProps = {
  title?: string;
  caption?: string;
};

export default function ValidationLoading({
  title = "Validating Markdown...",
  caption = "Checking document structure, please wait.",
}: ValidationLoadingProps = {}) {
  return (
    <div
      aria-hidden="true"
      className="relative flex min-h-[26rem] flex-col items-center justify-center gap-6 overflow-hidden rounded-2xl border border-zinc-800/80 bg-zinc-900/50 px-4 py-10 shadow-xl shadow-black/25 sm:min-h-[30rem]"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(34,211,238,0.12),transparent_65%)]" />

      <div className="relative w-72 max-w-full sm:w-80">
        <svg
          viewBox="0 0 300 144"
          className="h-auto w-full overflow-visible"
          focusable="false"
        >
          <defs>
            <linearGradient
              id="d9p-ink"
              gradientUnits="userSpaceOnUse"
              x1="20"
              y1="20"
              x2="260"
              y2="120"
            >
              <stop offset="0%" stopColor="#67e8f9" />
              <stop offset="55%" stopColor="#22d3ee" />
              <stop offset="100%" stopColor="#2dd4bf" />
            </linearGradient>
            <pattern
              id="d9p-dots"
              width="5"
              height="5"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="2.5" cy="2.5" r="1.8" fill="white" />
            </pattern>
            <mask id="d9p-dot-mask">
              <rect width="300" height="144" fill="url(#d9p-dots)" />
            </mask>
          </defs>

          <g
            mask="url(#d9p-dot-mask)"
            fill="none"
            stroke="url(#d9p-ink)"
            strokeWidth={12}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* d */}
            <g className="d9p-letter d9p-letter-d">
              <circle cx="44" cy="78" r="20" />
              <path d="M69 22v76" />
            </g>
            {/* 9 */}
            <g className="d9p-letter d9p-letter-nine">
              <circle cx="140" cy="54" r="20" />
              <path d="M166 54v24a20 20 0 0 1-20 20h-8" />
            </g>
            {/* p */}
            <g className="d9p-letter d9p-letter-p">
              <path d="M206 54v62" />
              <circle cx="232" cy="80" r="20" />
            </g>
          </g>

          <rect
            className="d9p-cursor"
            x="130"
            y="130"
            width="40"
            height="6"
            rx="3"
            fill="#22d3ee"
          />
        </svg>
      </div>

      <div className="relative flex flex-col items-center gap-1.5 text-center">
        <p className="font-mono text-sm font-semibold tracking-[0.22em] text-cyan-300 uppercase">
          {title}
        </p>
        <p className="text-xs text-zinc-500">{caption}</p>
      </div>
    </div>
  );
}
