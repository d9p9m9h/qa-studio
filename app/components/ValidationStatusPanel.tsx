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

function PanelContent({ state }: { state: ValidationPanelState }) {
  switch (state.kind) {
    case "idle":
      return <p className="text-xl text-teal-500">Ready to validate</p>;

    case "loading":
      return (
        <p className="flex items-center gap-3 text-zinc-300">
          <span
            aria-hidden="true"
            className="size-4 animate-spin rounded-full border-2 border-zinc-600 border-t-zinc-200"
          />
          Validating Markdown...
        </p>
      );

    case "complete": {
      const { errorCount, warningCount } = state;
      if (errorCount === 0 && warningCount === 0) {
        return (
          <p className="text-emerald-400">
            Validation completed. No errors or warnings were found.
          </p>
        );
      }
      return (
        <p className="text-amber-400">
          Validation completed. {errorCount} error{errorCount === 1 ? "" : "s"}
          , {warningCount} warning{warningCount === 1 ? "" : "s"} found.
        </p>
      );
    }

    case "error":
      return (
        <p className="text-red-400">Validation failed: {state.message}</p>
      );
  }
}

export default function ValidationStatusPanel({
  state,
}: {
  state: ValidationPanelState;
}) {
  return (
    <section
      aria-label="Validation status"
      className="rounded-lg border border-zinc-600 bg-zinc-900 px-6 py-4"
    >
      <div
        role="status"
        aria-live="polite"
        className="flex flex-col min-h-7 items-center text-sm sm:text-base"
      >
        <PanelContent state={state} />
      </div>
    </section>
  );
}
