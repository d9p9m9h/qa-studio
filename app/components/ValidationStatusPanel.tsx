import { memo, type CSSProperties } from "react";
import { GUIDE_TITLES, type GuideId } from "./guide-catalog";

export type ValidationPanelState =
  | { kind: "idle" }
  | { kind: "loading" }
  | {
    kind: "complete";
    errorCount: number;
    warningCount: number;
  }
  | {
    kind: "error";
    message: string;
  };

type PanelCssVars = CSSProperties & {
  "--led-copies"?: string;
  "--led-duration"?: string;
};

type StatusPresentation = {
  key: string;
  tone: string;
  text: string;
  label: string;
  showLoadingDots: boolean;
};

// Rough monospace glyph width and board width (px) used to size the marquee
// so the ticker loops without blank gaps on any viewport up to the max width.
const CHAR_WIDTH_PX = 10;
const COPY_GAP_PX = 64;
const BOARD_WIDTH_PX = 1100;
const SPEED_PX_PER_SECOND = 65;

function getPresentation(state: ValidationPanelState): StatusPresentation {
  switch (state.kind) {
    case "idle":
      return {
        key: "idle",
        tone: "text-teal-400",
        text: "Ready to validate",
        label: "Standby",
        showLoadingDots: false,
      };

    case "loading":
      return {
        key: "loading",
        tone: "text-cyan-400",
        text: "Validating Markdown...",
        label: "Checking",
        showLoadingDots: true,
      };

    case "complete": {
      const { errorCount, warningCount } = state;
      if (errorCount === 0 && warningCount === 0) {
        return {
          key: "complete-0-0",
          tone: "text-emerald-400",
          text: "Validation completed. No errors or warnings were found.",
          label: "Passed",
          showLoadingDots: false,
        };
      }
      return {
        key: `complete-${errorCount}-${warningCount}`,
        tone: "text-amber-400",
        text: `Validation completed. ${errorCount} error${errorCount === 1 ? "" : "s"}, ${warningCount} warning${warningCount === 1 ? "" : "s"} found.`,
        label: "Review",
        showLoadingDots: false,
      };
    }

    case "error":
      return {
        key: `error-${state.message}`,
        tone: "text-red-400",
        text: `Validation failed: ${state.message}`,
        label: "Failed",
        showLoadingDots: false,
      };
  }
}

function getLedLayout(text: string): {
  copies: number;
  durationSeconds: number;
} {
  const periodWidth = Math.max(text.length * CHAR_WIDTH_PX, 120) + COPY_GAP_PX;
  const copies = Math.max(2, Math.ceil(BOARD_WIDTH_PX / periodWidth) + 1);
  const durationSeconds = Math.max(4, periodWidth / SPEED_PX_PER_SECOND);
  return { copies, durationSeconds };
}

function ValidationStatusPanel({
  state,
  activeGuide,
  docsEnabled,
  onOpenGuide,
}: {
  state: ValidationPanelState;
  activeGuide: GuideId | null;
  docsEnabled: boolean;
  onOpenGuide: () => void;
}) {
  const { key, tone, text, label, showLoadingDots } =
    getPresentation(state);
  // While a guide is open the board shows its name instead of the status text.
  const displayText = activeGuide === null ? text : GUIDE_TITLES[activeGuide];
  const displayKey = activeGuide === null ? key : `guide-${activeGuide}`;
  const { copies, durationSeconds } = getLedLayout(displayText);
  const targetGuide = activeGuide ?? "markdown";
  const trackStyle: PanelCssVars = {
    "--led-copies": String(copies),
    "--led-duration": `${durationSeconds.toFixed(2)}s`,
  };

  return (
    <section
      aria-label="Validation status"
      className="led-board rounded-2xl border border-zinc-700/80 px-5 py-4 sm:px-6"
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <span className="text-[10px] font-semibold tracking-[0.28em] text-zinc-500 uppercase">
          Status monitor
        </span>
        <span
          className={`flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.2em] uppercase ${tone}`}
        >
          <span
            aria-hidden="true"
            className="size-1.5 rounded-full bg-current shadow-[0_0_8px_currentColor]"
          />
          {label}
        </span>
      </div>
      <div className="group relative">
        <div
          role="status"
          aria-live="polite"
          className={`led-viewport flex min-h-12 items-center overflow-hidden transition-opacity duration-150 ${tone} ${
            docsEnabled
              ? "group-hover:opacity-0 group-has-[:focus-visible]:opacity-0"
              : ""
          }`}
        >
          {showLoadingDots && (
            <span aria-hidden="true" className="led-loading-dots">
              <span />
              <span />
              <span />
            </span>
          )}
          <div key={displayKey} className="led-roll">
            <div className="led-track" style={trackStyle}>
              {Array.from({ length: copies }, (_, index) => (
                <span
                  key={index}
                  className="led-copy"
                  aria-hidden={index === 0 ? undefined : "true"}
                >
                  <span className="led-text">{displayText}</span>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Hovering or keyboard-focusing the board replaces the ticker with the docs entry. */}
        <div
          className={`pointer-events-none absolute inset-0 flex flex-wrap items-center gap-x-3 gap-y-1.5 opacity-0 transition-opacity duration-150 ${
            docsEnabled
              ? "group-hover:pointer-events-auto group-hover:opacity-100 group-has-[:focus-visible]:pointer-events-auto group-has-[:focus-visible]:opacity-100"
              : ""
          }`}
        >
          <span
            aria-hidden="true"
            className="text-[10px] font-semibold tracking-[0.28em] text-zinc-500 uppercase"
          >
            Documentation
          </span>
          <button
            type="button"
            onClick={onOpenGuide}
            disabled={!docsEnabled}
            aria-label={`Open ${GUIDE_TITLES[targetGuide]}`}
            className="inline-flex items-center gap-2 rounded-full border border-cyan-500/40 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-semibold text-cyan-300 transition-colors hover:border-cyan-400/70 hover:bg-cyan-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <BookIcon />
            {activeGuide === null ? "Open guide" : GUIDE_TITLES[activeGuide]}
            <span
              aria-hidden="true"
              className="hidden text-[10px] font-medium tracking-wide text-zinc-500 sm:inline"
            >
              Markdown · Diagram
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}

function BookIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      className="size-3.5"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 6.5C10.5 5 8.4 4.5 5 4.5v13c3.4 0 5.5.5 7 2 1.5-1.5 3.6-2 7-2v-13c-3.4 0-5.5.5-7 2zm0 0v13"
      />
    </svg>
  );
}

export default memo(ValidationStatusPanel);
