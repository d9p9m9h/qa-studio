"use client";

import {
  memo,
  useCallback,
  useState,
  type KeyboardEvent,
} from "react";
import dynamic from "next/dynamic";
import type { MDEditorProps } from "@uiw/react-md-editor";

type SanitizedEditorProps = Omit<MDEditorProps, "previewOptions">;

// Load the heavy editor and sanitizer only after the draft is first rendered.
const MDEditor = dynamic(
  async () => {
    const [{ default: Editor }, { default: rehypeSanitize }] =
      await Promise.all([
        import("@uiw/react-md-editor"),
        import("rehype-sanitize"),
      ]);

    return function SanitizedEditor(props: SanitizedEditorProps) {
      return (
        <Editor
          {...props}
          previewOptions={{ rehypePlugins: [[rehypeSanitize]] }}
        />
      );
    };
  },
  {
    ssr: false,
    loading: () => (
      <p className="px-4 py-6 text-sm text-zinc-500">Loading editor...</p>
    ),
  },
);

const filterCommands: NonNullable<MDEditorProps["commandsFilter"]> = (
  command,
) => (command.name === "live" ? false : command);

// Memoized so typing in the page textareas does not re-render the editor
// while the panel keeps its own draft open.
const EditorSurface = memo(function EditorSurface({
  draft,
  isDisabled,
  onDraftChange,
}: {
  draft: string;
  isDisabled: boolean;
  onDraftChange: (value: string) => void;
}) {
  return (
    <div
      data-color-mode="dark"
      className="w-full min-w-0 rounded-xl border border-zinc-700/70 bg-zinc-950/70"
    >
      <MDEditor
        value={draft}
        onChange={onDraftChange}
        preview="edit"
        height={360}
        disabled={isDisabled}
        commandsFilter={filterCommands}
      />
    </div>
  );
});

type MarkdownEditorPanelProps = {
  source: string;
  translated: string;
  isDisabled: boolean;
  onApply: (target: "source" | "translated", value: string) => void;
};

type DraftTarget = "source" | "translated";

const LOAD_BUTTON_CLASS =
  "inline-flex items-center justify-center rounded-full border border-cyan-500/40 bg-cyan-500/5 px-3.5 py-1.5 text-xs font-semibold text-cyan-300 transition-colors hover:border-cyan-400/70 hover:bg-cyan-500/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900 disabled:cursor-not-allowed disabled:opacity-40";

const DRAFT_ACTION_BUTTON_CLASS =
  "inline-flex items-center justify-center rounded-full border border-zinc-700/80 bg-zinc-950/50 px-3 py-1.5 text-xs font-semibold text-zinc-300 transition-colors hover:border-zinc-500 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900 disabled:cursor-not-allowed disabled:opacity-40";

const CONFIRM_BUTTON_CLASS =
  "rounded-full border border-amber-400/50 bg-amber-400/10 px-3 py-1 text-[11px] font-semibold text-amber-200 transition-colors hover:bg-amber-400/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300";

const CANCEL_BUTTON_CLASS =
  "rounded-full px-2.5 py-1 text-[11px] font-semibold text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400";

const APPLY_BUTTON_CLASS =
  "inline-flex items-center justify-center rounded-full bg-linear-to-r from-cyan-400 via-cyan-500 to-teal-400 px-6 py-2 text-sm font-bold text-zinc-950 shadow-[0_0_24px_-8px_rgba(34,211,238,0.75)] transition-all hover:brightness-110 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none";

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      className={`size-4 transition-transform ${open ? "rotate-180" : ""}`}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 15l6-6 6 6" />
    </svg>
  );
}

function AlertIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      className="mt-0.5 size-4 shrink-0"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 9v4m0 4h.01M10.3 4.3 2.6 18a1.5 1.5 0 0 0 1.3 2.2h16.2a1.5 1.5 0 0 0 1.3-2.2L13.7 4.3a1.9 1.9 0 0 0-3.4 0Z"
      />
    </svg>
  );
}

function TerminalIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      className="size-4 shrink-0 text-cyan-300"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M5 7l4 4-4 4M12 15h7"
      />
    </svg>
  );
}

type DraftAction =
  | { kind: "unload" }
  | { kind: "reload" }
  | { kind: "load"; target: DraftTarget };

export default function MarkdownEditorPanel({
  source,
  translated,
  isDisabled,
  onApply,
}: MarkdownEditorPanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [draftTarget, setDraftTarget] = useState<DraftTarget | null>(null);
  // Snapshot the textarea value when the draft was loaded or last applied so
  // edits and outside changes to the textarea can be told apart.
  const [loadedValue, setLoadedValue] = useState("");
  const [pendingAction, setPendingAction] = useState<DraftAction | null>(null);

  const currentValue =
    draftTarget === "source"
      ? source
      : draftTarget === "translated"
        ? translated
        : "";
  const isDirty = draftTarget !== null && draft !== loadedValue;
  const isStale = draftTarget !== null && currentValue !== loadedValue;

  function loadDraft(target: DraftTarget) {
    const value = target === "source" ? source : translated;
    setDraft(value);
    setLoadedValue(value);
    setDraftTarget(target);
    setPendingAction(null);
  }

  function unloadDraft() {
    setDraft("");
    setLoadedValue("");
    setDraftTarget(null);
    setPendingAction(null);
  }

  function handleLoad(target: DraftTarget) {
    if (isDirty) {
      setPendingAction({ kind: "load", target });
      return;
    }
    loadDraft(target);
  }

  function handleReload() {
    if (draftTarget === null) return;
    if (isDirty) {
      setPendingAction({ kind: "reload" });
      return;
    }
    const value = draftTarget === "source" ? source : translated;
    setDraft(value);
    setLoadedValue(value);
  }

  function handleUnload() {
    if (isDirty) {
      setPendingAction({ kind: "unload" });
      return;
    }
    unloadDraft();
  }

  function confirmPendingAction() {
    if (pendingAction === null) return;
    if (pendingAction.kind === "unload") {
      unloadDraft();
    } else if (pendingAction.kind === "reload") {
      if (draftTarget !== null) {
        const value = draftTarget === "source" ? source : translated;
        setDraft(value);
        setLoadedValue(value);
      }
      setPendingAction(null);
    } else {
      loadDraft(pendingAction.target);
    }
  }

  function handleApply() {
    if (draftTarget === null || isDisabled) return;
    onApply(draftTarget, draft);
    // Applying makes the draft the new textarea value.
    setLoadedValue(draft);
    setPendingAction(null);
  }

  const handleDraftChange = useCallback((value: string) => {
    setDraft(value ?? "");
    setPendingAction(null);
  }, []);

  // Keep Ctrl/Cmd+Enter inside the draft editor from reaching any outer
  // validation shortcut. Editor shortcuts are handled on the textarea itself.
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      event.stopPropagation();
    }
  }

  const targetLabel =
    draftTarget === "source"
      ? "Source"
      : draftTarget === "translated"
        ? "Translated"
        : null;

  const pendingMessage =
    pendingAction === null
      ? null
      : pendingAction.kind === "unload"
        ? "Unload this draft? Unsaved edits will be lost."
        : pendingAction.kind === "reload"
          ? `Reload from ${targetLabel ?? "the textarea"} Markdown? Unsaved draft edits will be lost.`
          : `Load ${pendingAction.target === "source" ? "Source" : "Translated"} Markdown? Unsaved draft edits will be lost.`;

  const pendingConfirmLabel =
    pendingAction === null
      ? null
      : pendingAction.kind === "unload"
        ? "Discard & Unload"
        : pendingAction.kind === "reload"
          ? "Discard & Reload"
          : "Discard & Load";

  return (
    <section
      aria-label="Markdown Draft Editor"
      className="rounded-2xl border border-zinc-800/80 bg-zinc-900/50 shadow-xl shadow-black/25"
      onKeyDown={handleKeyDown}
    >
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-controls="markdown-draft-panel"
        className="flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left transition-colors hover:bg-zinc-800/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cyan-400 sm:px-5"
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <TerminalIcon />
          <span className="truncate text-sm font-semibold text-zinc-100">
            Markdown Draft Editor
          </span>
          <span className="hidden text-[11px] text-zinc-500 sm:inline">
            Load → Edit → Apply
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-1.5 text-[10px] font-semibold tracking-[0.2em] text-zinc-400 uppercase">
          {isOpen ? "Close" : "Open"}
          <ChevronIcon open={isOpen} />
        </span>
      </button>

      <div
        id="markdown-draft-panel"
        hidden={!isOpen}
        className="border-t border-zinc-800/80 p-4 sm:p-5"
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleLoad("source")}
              disabled={isDisabled}
              className={LOAD_BUTTON_CLASS}
            >
              Load Source
            </button>
            <button
              type="button"
              onClick={() => handleLoad("translated")}
              disabled={isDisabled}
              className={LOAD_BUTTON_CLASS}
            >
              Load Translated
            </button>
            {targetLabel !== null && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700/80 bg-zinc-950/70 px-2.5 py-1 text-[11px] font-semibold text-zinc-300">
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_currentColor]"
                />
                Editing {targetLabel} Markdown
              </span>
            )}
            {draftTarget !== null && (
              <>
                <button
                  type="button"
                  onClick={handleReload}
                  disabled={!isDirty && !isStale}
                  aria-label={`Reload draft from ${targetLabel} Markdown`}
                  className={DRAFT_ACTION_BUTTON_CLASS}
                >
                  Reload
                </button>
                <button
                  type="button"
                  onClick={handleUnload}
                  aria-label="Unload draft"
                  className={DRAFT_ACTION_BUTTON_CLASS}
                >
                  Unload
                </button>
              </>
            )}
          </div>

          {pendingMessage !== null && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200"
            >
              <span>{pendingMessage}</span>
              <span className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={confirmPendingAction}
                  className={CONFIRM_BUTTON_CLASS}
                >
                  {pendingConfirmLabel}
                </button>
                <button
                  type="button"
                  onClick={() => setPendingAction(null)}
                  className={CANCEL_BUTTON_CLASS}
                >
                  Cancel
                </button>
              </span>
            </div>
          )}

          {isStale && pendingAction === null && (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200"
            >
              <AlertIcon />
              <span>
                {targetLabel} Markdown changed outside this draft. Reload to
                load the latest text, or Apply to replace it with your draft.
              </span>
            </p>
          )}

          {draftTarget === null ? (
            <p className="rounded-xl border border-dashed border-zinc-700/80 bg-zinc-950/40 px-4 py-6 text-center text-sm text-zinc-500">
              Load Source or Load Translated to start a draft. Nothing changes
              in the textareas until you apply it.
            </p>
          ) : (
            <EditorSurface
              draft={draft}
              isDisabled={isDisabled}
              onDraftChange={handleDraftChange}
            />
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-zinc-500">
              Apply replaces only the selected Markdown textarea. The panel
              stays open with your draft.
            </p>
            <button
              type="button"
              onClick={handleApply}
              disabled={isDisabled || draftTarget === null}
              className={APPLY_BUTTON_CLASS}
            >
              Apply{targetLabel !== null ? ` to ${targetLabel}` : ""}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
