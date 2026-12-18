import ValidatorForm from "./components/ValidatorForm";

export default function Home() {
  return (
    <main className="relative flex w-full flex-1 flex-col overflow-hidden bg-zinc-950 px-4 py-10 text-zinc-100 sm:px-6 sm:py-14">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="studio-grid absolute inset-0" />
        <div className="absolute -top-40 left-1/2 h-96 w-[44rem] -translate-x-1/2 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="absolute -right-24 bottom-0 size-80 rounded-full bg-teal-400/5 blur-3xl" />
      </div>

      <div className="relative mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 sm:gap-10">
        <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-center gap-4">
            <div
              aria-hidden="true"
              className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-cyan-400/30 bg-linear-to-br from-cyan-500/20 to-teal-500/5 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_0_24px_-6px_rgba(34,211,238,0.5)]"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                className="size-6 text-cyan-300"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 6h10M4 12h7M4 18h5"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M14.5 14.5l2.5 2.5 4-5"
                />
              </svg>
            </div>
            <div>
              <p className="text-[10px] font-semibold tracking-[0.3em] text-cyan-400/80 uppercase">
                Markdown QA Workspace
              </p>
              <h1 className="mt-1 bg-linear-to-r from-zinc-50 via-zinc-100 to-zinc-400 bg-clip-text text-2xl font-bold tracking-tight text-transparent sm:text-4xl">
                QA Studio
              </h1>
            </div>
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-zinc-400 sm:text-right">
            Compare source and translated Markdown and catch structural drift
            before it ships.
          </p>
        </header>

        <ValidatorForm />

        <footer className="mt-auto flex flex-col items-center justify-between gap-2 border-t border-zinc-800/70 pt-5 text-[11px] text-zinc-600 sm:flex-row">
          <span>Runs on demand · nothing is stored</span>
          <span className="font-mono">Markdown · GFM</span>
        </footer>
      </div>
    </main>
  );
}
