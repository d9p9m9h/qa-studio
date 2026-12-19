import { memo, type CSSProperties } from "react";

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
}: {
  state: ValidationPanelState;
}) {
  const { key, tone, text, label, showLoadingDots } =
    getPresentation(state);
  const { copies, durationSeconds } = getLedLayout(text);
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
      <div
        role="status"
        aria-live="polite"
        className={`led-viewport flex min-h-12 items-center overflow-hidden ${tone}`}
      >
        {showLoadingDots && (
          <span aria-hidden="true" className="led-loading-dots">
            <span />
            <span />
            <span />
          </span>
        )}
        <div key={key} className="led-roll">
          <div className="led-track" style={trackStyle}>
            {Array.from({ length: copies }, (_, index) => (
              <span
                key={index}
                className="led-copy"
                aria-hidden={index === 0 ? undefined : "true"}
              >
                <span className="led-text">{text}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default memo(ValidationStatusPanel);
