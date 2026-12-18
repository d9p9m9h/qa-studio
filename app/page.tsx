import ValidationStatusPanel, {
  type ValidationPanelState,
} from "./components/ValidationStatusPanel";

const initialPanelState: ValidationPanelState = { kind: "idle" };

export default function Home() {
  return (
    <main className="flex w-full flex-1 flex-col bg-zinc-950 px-4 py-10 text-zinc-100 sm:px-6 sm:py-14">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-10 sm:gap-12">
        <h1 className="text-xl text-cyan-600 font-semibold tracking-tight sm:text-4xl">
          QA Studio
        </h1>

        <ValidationStatusPanel state={initialPanelState} />

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-10">
          <div className="flex min-w-0 flex-col gap-2">
            <label
              htmlFor="source-markdown"
              className="text-sm font-medium text-cyan-600"
            >
              MD⇩
            </label>
            <textarea
              id="source-markdown"
              name="sourceMarkdown"
              rows={16}
              spellCheck={false}
              placeholder="Paste the original Markdown here..."
              className="min-h-72 w-full resize-y rounded-lg border border-zinc-600 bg-zinc-900 p-4 font-mono text-sm leading-6 text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-400 focus:outline-none focus:ring-1 focus:ring-zinc-400"
            />
          </div>

          <div className="flex min-w-0 flex-col gap-2">
            <label
              htmlFor="translated-markdown"
              className="text-sm font-medium text-cyan-600"
            >
              MD⇩
            </label>
            <textarea
              id="translated-markdown"
              name="translatedMarkdown"
              rows={16}
              spellCheck={false}
              placeholder="Paste the validation Markdown here..."
              className="min-h-72 w-full resize-y rounded-lg border border-zinc-600 bg-zinc-900 p-4 font-mono text-sm leading-6 text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-400 focus:outline-none focus:ring-1 focus:ring-zinc-400"
            />
          </div>
        </div>

        <div className="flex justify-center">
          <button
            type="button"
            disabled
            className="rounded-full bg-cyan-600 px-12 py-3 text-base font-semibold text-zinc-900 transition-colors disabled:cursor-not-allowed disabled:opacity-50"
          >
            Validate
          </button>
        </div>
      </div>
    </main>
  );
}
