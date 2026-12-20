"use client";

import {
  useCallback,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type KeyboardEvent,
} from "react";
import dynamic from "next/dynamic";
import type { GuideId } from "./guide-catalog";
import MarkdownEditorPanel from "./MarkdownEditorPanel";
import ValidationLoading from "./ValidationLoading";
import ValidationStatusPanel, {
  type ValidationPanelState,
} from "./ValidationStatusPanel";

// The guide text and Markdown preview are only downloaded when a guide opens.
const GuidePanel = dynamic(() => import("./GuidePanel"), {
  ssr: false,
  loading: () => (
    <p className="px-4 py-6 text-sm text-zinc-500">Loading guide...</p>
  ),
});

const GUIDE_LOADING_MS = 2000;
const DEFAULT_GUIDE: GuideId = "markdown";
import { MAX_CHARS, MAX_FILE_BYTES } from "@/lib/validate/limits";
import type {
  Issue,
  IssueCategory,
  ValidateResponse,
} from "@/lib/validate/types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isIssueCategory(value: unknown): value is IssueCategory {
  return (
    value === "structure" ||
    value === "glossary" ||
    value === "burmese" ||
    value === "hygiene"
  );
}

function isIssue(value: unknown): value is Issue {
  if (!isRecord(value)) return false;
  if (typeof value.code !== "string") return false;
  if (value.level !== "error" && value.level !== "warning") return false;
  if (!isIssueCategory(value.category)) return false;
  if (typeof value.message !== "string") return false;
  if (value.line !== undefined && typeof value.line !== "number") return false;
  return true;
}

function isValidateResponse(value: unknown): value is ValidateResponse {
  if (!isRecord(value)) return false;
  if (!Array.isArray(value.issues)) return false;
  const issues: unknown[] = value.issues;
  return issues.every(isIssue);
}

async function readErrorMessage(response: Response): Promise<string> {
  try {
    const data: unknown = await response.json();
    if (isRecord(data) && typeof data.error === "string") {
      return data.error;
    }
  } catch {
    // Fall through to the generic message when the body is not JSON.
  }
  return `Validation request failed with status ${response.status}.`;
}

type ValidationOutcome =
  | { kind: "complete"; issues: Issue[] }
  | { kind: "error"; message: string };

// Calls the API and always resolves to an outcome, so callers can show it
// after the minimum loading time without handling thrown errors.
async function requestValidation(
  source: string,
  translated: string,
): Promise<ValidationOutcome> {
  try {
    const response = await fetch("/api/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ source, translated }),
    });

    if (!response.ok) {
      return { kind: "error", message: await readErrorMessage(response) };
    }

    let data: unknown;
    try {
      data = await response.json();
    } catch {
      return {
        kind: "error",
        message: "The server returned an invalid JSON response.",
      };
    }

    if (!isValidateResponse(data)) {
      return {
        kind: "error",
        message: "The server response did not match the expected format.",
      };
    }

    return { kind: "complete", issues: data.issues };
  } catch {
    return {
      kind: "error",
      message: "Network error. Could not reach the validation server.",
    };
  }
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function UploadIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      className="size-4"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M4 17v1.5A2.5 2.5 0 0 0 6.5 21h11a2.5 2.5 0 0 0 2.5-2.5V17"
      />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      className="size-3.5"
    >
      <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

function SparkIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      className="size-4"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z"
      />
    </svg>
  );
}

function SpinnerIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      className="size-4 animate-spin"
    >
      <path
        strokeLinecap="round"
        d="M12 3a9 9 0 1 0 9 9"
      />
    </svg>
  );
}

function CheckCircleIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      className="size-5"
    >
      <circle cx="12" cy="12" r="9" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M8.5 12.5l2.3 2.3 4.7-5.1" />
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
      className="size-4 shrink-0"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 4l9 15H3L12 4zm0 5.5v4.5m0 2.5h.01"
      />
    </svg>
  );
}

function FileIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      className="size-3.5 shrink-0"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M7 3h7l4 4v14H7V3zm7 0v4h4"
      />
    </svg>
  );
}

const CARD_BASE =
  "relative flex min-w-0 flex-col gap-3 rounded-2xl border p-4 shadow-xl shadow-black/25 backdrop-blur-sm transition-colors sm:p-5";
const CARD_IDLE = "border-zinc-800/80 bg-zinc-900/50";
const CARD_DRAG = "border-cyan-400/60 bg-cyan-500/[0.05]";

const TEXTAREA_CLASS =
  "studio-scroll min-h-80 w-full resize-y rounded-xl border border-zinc-700/70 bg-zinc-950/70 p-4 font-mono text-[13px] leading-6 text-zinc-100 shadow-inner shadow-black/40 transition-colors placeholder:text-zinc-600 focus:border-cyan-500/70 focus:outline-none focus:ring-2 focus:ring-cyan-500/20";

const UPLOAD_LABEL_CLASS =
  "inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-cyan-500/40 bg-cyan-500/5 px-3.5 py-1.5 text-xs font-semibold text-cyan-300 transition-colors hover:border-cyan-400/70 hover:bg-cyan-500/15 peer-focus-visible:ring-2 peer-focus-visible:ring-cyan-400 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-zinc-900";

type Side = "source" | "translated";

function getCountClass(length: number): string {
  if (length > MAX_CHARS) return "text-red-400";
  if (length > MAX_CHARS * 0.9) return "text-amber-400";
  return "text-zinc-500";
}

export default function ValidatorForm() {
  const [source, setSource] = useState("");
  const [translated, setTranslated] = useState("");
  const [status, setStatus] = useState<ValidationPanelState>({
    kind: "idle",
  });
  const [issues, setIssues] = useState<Issue[]>([]);
  const [sourceFileError, setSourceFileError] = useState<string | null>(null);
  const [translatedFileError, setTranslatedFileError] = useState<string | null>(
    null,
  );
  const [sourceFileName, setSourceFileName] = useState<string | null>(null);
  const [translatedFileName, setTranslatedFileName] = useState<string | null>(
    null,
  );
  const [dropTarget, setDropTarget] = useState<Side | null>(null);
  const [activeGuide, setActiveGuide] = useState<GuideId | null>(null);
  // Keep the last guide mounted after it closes so reopening it does not parse
  // and render the whole Markdown document again.
  const [mountedGuide, setMountedGuide] = useState<GuideId | null>(null);
  const [loadingGuide, setLoadingGuide] = useState<GuideId | null>(null);
  const lastGuideRef = useRef<GuideId>(DEFAULT_GUIDE);
  const activeGuideRef = useRef<GuideId | null>(null);
  const mountedGuideRef = useRef<GuideId | null>(null);
  const guideRequestRef = useRef(0);

  const sourceTooLong = source.length > MAX_CHARS;
  const translatedTooLong = translated.length > MAX_CHARS;
  // The guide takes over the whole workspace, including the editor footer.
  // Keep these controls mounted (the draft editor owns local state) and hide
  // them with the native hidden attribute instead of a display utility class.
  const guideVisible = activeGuide !== null || loadingGuide !== null;

  // Validation and guide preview share the same document area.
  const canValidate =
    status.kind !== "loading" &&
    activeGuide === null &&
    loadingGuide === null &&
    source.trim() !== "" &&
    translated.trim() !== "" &&
    !sourceTooLong &&
    !translatedTooLong;

  // Show the d9p loading panel for at least 2 seconds before the guide appears.
  const openGuide = useCallback(async (id: GuideId) => {
    // Clicking the docs entry while the same guide is already open is a no-op.
    if (id === activeGuideRef.current) return;
    // A guide that is still mounted can reappear immediately without the
    // loading panel or another Markdown parse.
    if (mountedGuideRef.current === id) {
      guideRequestRef.current += 1;
      activeGuideRef.current = id;
      setLoadingGuide(null);
      setActiveGuide(id);
      return;
    }
    const request = guideRequestRef.current + 1;
    guideRequestRef.current = request;
    lastGuideRef.current = id;
    mountedGuideRef.current = id;
    setMountedGuide(id);
    activeGuideRef.current = null;
    setActiveGuide(null);
    setLoadingGuide(id);
    // Start fetching the lazy guide chunk while the loading panel is visible.
    void import("./GuidePanel");
    await delay(GUIDE_LOADING_MS);
    if (guideRequestRef.current !== request) return;
    activeGuideRef.current = id;
    setLoadingGuide(null);
    setActiveGuide(id);
  }, []);

  const handleOpenGuideFromPanel = useCallback(() => {
    void openGuide(lastGuideRef.current);
  }, [openGuide]);

  function handleSelectGuide(id: GuideId) {
    void openGuide(id);
  }

  const handleCloseGuide = useCallback(() => {
    guideRequestRef.current += 1;
    activeGuideRef.current = null;
    setLoadingGuide(null);
    setActiveGuide(null);
  }, []);

  // After a result is shown, editing or uploading resets the panel and list.
  function resetResult() {
    if (status.kind === "complete" || status.kind === "error") {
      setIssues([]);
      setStatus({ kind: "idle" });
    }
  }

  function handleSourceChange(event: ChangeEvent<HTMLTextAreaElement>) {
    setSource(event.target.value);
    resetResult();
  }

  function handleTranslatedChange(event: ChangeEvent<HTMLTextAreaElement>) {
    setTranslated(event.target.value);
    resetResult();
  }

  async function handleValidate() {
    setStatus({ kind: "loading" });
    setIssues([]);

    // Keep the loading animation visible for at least 3 seconds.
    const [outcome] = await Promise.all([
      requestValidation(source, translated),
      delay(3000),
    ]);

    if (outcome.kind === "error") {
      setStatus({ kind: "error", message: outcome.message });
      return;
    }

    const errorCount = outcome.issues.filter(
      (issue) => issue.level === "error",
    ).length;
    const warningCount = outcome.issues.filter(
      (issue) => issue.level === "warning",
    ).length;

    setIssues(outcome.issues);
    setStatus({ kind: "complete", errorCount, warningCount });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      if (!canValidate) return;
      event.preventDefault();
      void handleValidate();
    }
  }

  async function applyFile(file: File, side: Side) {
    const setFileError =
      side === "source" ? setSourceFileError : setTranslatedFileError;
    setFileError(null);

    const lowerName = file.name.toLowerCase();
    if (!lowerName.endsWith(".md") && !lowerName.endsWith(".markdown")) {
      setFileError("Please choose a .md or .markdown file.");
      return;
    }
    if (file.size === 0) {
      setFileError("The selected file is empty.");
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setFileError(
        `The selected file is too large (maximum ${MAX_FILE_BYTES} bytes).`,
      );
      return;
    }

    try {
      const text = await file.text();
      if (side === "source") {
        setSource(text);
        setSourceFileName(file.name);
      } else {
        setTranslated(text);
        setTranslatedFileName(file.name);
      }
      resetResult();
    } catch {
      setFileError("Could not read the file. Please try again.");
    }
  }

  async function handleFileChange(
    event: ChangeEvent<HTMLInputElement>,
    side: Side,
  ) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    // Reset so choosing the same file again still fires a change event.
    input.value = "";

    if (file === undefined) return;
    await applyFile(file, side);
  }

  function handleDragOver(event: DragEvent<HTMLDivElement>, side: Side) {
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
    setDropTarget(side);
  }

  function handleDragLeave(event: DragEvent<HTMLDivElement>) {
    const next = event.relatedTarget;
    if (next instanceof Node && event.currentTarget.contains(next)) return;
    setDropTarget(null);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>, side: Side) {
    event.preventDefault();
    setDropTarget(null);
    const file = event.dataTransfer.files[0];
    if (file === undefined) return;
    void applyFile(file, side);
  }

  function handleClear(side: Side) {
    if (side === "source") {
      setSource("");
      setSourceFileName(null);
      setSourceFileError(null);
    } else {
      setTranslated("");
      setTranslatedFileName(null);
      setTranslatedFileError(null);
    }
    resetResult();
  }

  function handleApplyDraft(target: Side, value: string) {
    if (target === "source") {
      setSource(value);
    } else {
      setTranslated(value);
    }
    resetResult();
  }

  const errorCount = issues.filter(
    (issue) => issue.level === "error",
  ).length;
  const warningCount = issues.length - errorCount;

  return (
    <div className="flex flex-col gap-6 sm:gap-7">
      <ValidationStatusPanel
        state={status}
        activeGuide={activeGuide}
        docsEnabled={status.kind !== "loading" && loadingGuide === null}
        onOpenGuide={handleOpenGuideFromPanel}
      />

      {status.kind === "complete" && (
        <section
          aria-label="Validation results"
          className="ui-fade-in overflow-hidden rounded-2xl border border-zinc-800/80 bg-zinc-900/50 shadow-xl shadow-black/25 backdrop-blur-sm"
        >
          {issues.length === 0 ? (
            <div className="flex items-center gap-4 px-5 py-5 sm:px-6">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
                <CheckCircleIcon />
              </span>
              <div>
                <p className="font-semibold text-emerald-300">
                  No structure issues found
                </p>
                <p className="mt-0.5 text-xs text-zinc-500">
                  Both documents match the expected heading structure.
                </p>
              </div>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800/80 px-5 py-3.5 sm:px-6">
                <h2 className="text-[10px] font-semibold tracking-[0.24em] text-zinc-400 uppercase">
                  Issues found
                </h2>
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <span className="rounded-full border border-red-500/30 bg-red-500/10 px-2.5 py-0.5 text-red-300">
                    {errorCount} error{errorCount === 1 ? "" : "s"}
                  </span>
                  <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-amber-300">
                    {warningCount} warning{warningCount === 1 ? "" : "s"}
                  </span>
                </div>
              </div>
              <ul className="studio-scroll flex max-h-64 flex-col divide-y divide-zinc-800/70 overflow-y-auto px-5 sm:px-6">
                {issues.map((issue, index) => (
                  <li
                    key={`${issue.code}-${index}`}
                    className="flex items-start gap-4 py-4"
                  >
                    {issue.line !== undefined ? (
                      <span className="flex h-11 w-12 flex-none flex-col items-center justify-center rounded-lg border border-zinc-700/80 bg-zinc-950/80">
                        <span className="text-[9px] font-semibold tracking-widest text-zinc-500 uppercase">
                          Line
                        </span>
                        <span className="font-mono text-sm font-bold text-cyan-300">
                          {issue.line}
                        </span>
                      </span>
                    ) : (
                      <span
                        aria-hidden="true"
                        className="flex h-11 w-12 flex-none items-center justify-center rounded-lg border border-zinc-700/80 bg-zinc-950/80 text-zinc-500"
                      >
                        <AlertIcon />
                      </span>
                    )}
                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span
                          className={
                            issue.level === "error"
                              ? "inline-flex items-center gap-1.5 rounded-full border border-red-500/30 bg-red-500/10 px-2 py-0.5 font-bold tracking-wide text-red-400 uppercase"
                              : "inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 font-bold tracking-wide text-amber-400 uppercase"
                          }
                        >
                          <span
                            aria-hidden="true"
                            className="size-1.5 rounded-full bg-current"
                          />
                          {issue.level}
                        </span>
                        <code className="rounded bg-zinc-950/80 px-2 py-0.5 font-mono text-[11px] text-cyan-300">
                          {issue.code}
                        </code>
                      </div>
                      <p className="text-sm leading-relaxed text-zinc-300">
                        {issue.message}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}

      {status.kind === "loading" ? (
        <ValidationLoading />
      ) : loadingGuide !== null ? (
        <ValidationLoading
          title="Opening guide..."
          caption="Loading documentation, please wait."
        />
      ) : activeGuide === null ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6">
          <div
            onDragOver={(event) => handleDragOver(event, "source")}
            onDragLeave={handleDragLeave}
            onDrop={(event) => handleDrop(event, "source")}
            className={`${CARD_BASE} ${
              dropTarget === "source" ? CARD_DRAG : CARD_IDLE
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <label
                  htmlFor="source-markdown"
                  className="inline-flex items-center rounded-md border border-cyan-500/30 bg-cyan-500/10 px-2 py-1 text-xs font-semibold tracking-wide text-cyan-300"
                >
                  MD⇩
                </label>
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-zinc-100">
                    Source Markdown
                  </span>
                  <span className="text-[11px] text-zinc-500">
                    Original document
                  </span>
                </div>
              </div>
              <span
                className={`font-mono text-[11px] tabular-nums ${getCountClass(source.length)}`}
              >
                {source.length.toLocaleString()} /{" "}
                {MAX_CHARS.toLocaleString()}
              </span>
            </div>

            <textarea
              id="source-markdown"
              name="sourceMarkdown"
              rows={16}
              spellCheck={false}
              placeholder="Paste the original Markdown here..."
              value={source}
              onChange={handleSourceChange}
              onKeyDown={handleKeyDown}
              className={TEXTAREA_CLASS}
            />

            <div className="flex flex-wrap items-center gap-2.5">
              <input
                id="source-file"
                type="file"
                accept=".md,.markdown,text/markdown"
                onChange={(event) => handleFileChange(event, "source")}
                className="peer sr-only"
              />
              <label htmlFor="source-file" className={UPLOAD_LABEL_CLASS}>
                <UploadIcon />
                Upload .md
              </label>
              <span
                className={`inline-flex min-w-0 items-center gap-1.5 truncate text-xs ${
                  sourceFileName === null ? "text-zinc-500" : "text-zinc-200"
                }`}
              >
                {sourceFileName !== null && <FileIcon />}
                <span className="truncate">
                  {sourceFileName ?? "No file chosen"}
                </span>
              </span>
              {(source !== "" || sourceFileName !== null) && (
                <button
                  type="button"
                  onClick={() => handleClear("source")}
                  aria-label="Clear source Markdown"
                  className="ml-auto inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                >
                  <CloseIcon />
                  Clear
                </button>
              )}
            </div>

            {sourceFileError !== null && (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300"
              >
                <AlertIcon />
                {sourceFileError}
              </p>
            )}
            {sourceTooLong && (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300"
              >
                <AlertIcon />
                Source Markdown exceeds the {MAX_CHARS.toLocaleString()}{" "}
                character limit.
              </p>
            )}

            {dropTarget === "source" && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2 z-10 flex items-center justify-center rounded-xl border-2 border-dashed border-cyan-400/70 bg-zinc-950/85 text-sm font-semibold text-cyan-300 backdrop-blur-sm"
              >
                Drop Markdown file to load
              </div>
            )}
          </div>

          <div
            onDragOver={(event) => handleDragOver(event, "translated")}
            onDragLeave={handleDragLeave}
            onDrop={(event) => handleDrop(event, "translated")}
            className={`${CARD_BASE} ${
              dropTarget === "translated" ? CARD_DRAG : CARD_IDLE
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <label
                  htmlFor="translated-markdown"
                  className="inline-flex items-center rounded-md border border-cyan-500/30 bg-cyan-500/10 px-2 py-1 text-xs font-semibold tracking-wide text-cyan-300"
                >
                  MD⇩
                </label>
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-zinc-100">
                    Translated Markdown
                  </span>
                  <span className="text-[11px] text-zinc-500">
                    Document to validate
                  </span>
                </div>
              </div>
              <span
                className={`font-mono text-[11px] tabular-nums ${getCountClass(translated.length)}`}
              >
                {translated.length.toLocaleString()} /{" "}
                {MAX_CHARS.toLocaleString()}
              </span>
            </div>

            <textarea
              id="translated-markdown"
              name="translatedMarkdown"
              rows={16}
              spellCheck={false}
              placeholder="Paste the validation Markdown here..."
              value={translated}
              onChange={handleTranslatedChange}
              onKeyDown={handleKeyDown}
              className={TEXTAREA_CLASS}
            />

            <div className="flex flex-wrap items-center gap-2.5">
              <input
                id="translated-file"
                type="file"
                accept=".md,.markdown,text/markdown"
                onChange={(event) => handleFileChange(event, "translated")}
                className="peer sr-only"
              />
              <label htmlFor="translated-file" className={UPLOAD_LABEL_CLASS}>
                <UploadIcon />
                Upload .md
              </label>
              <span
                className={`inline-flex min-w-0 items-center gap-1.5 truncate text-xs ${
                  translatedFileName === null ? "text-zinc-500" : "text-zinc-200"
                }`}
              >
                {translatedFileName !== null && <FileIcon />}
                <span className="truncate">
                  {translatedFileName ?? "No file chosen"}
                </span>
              </span>
              {(translated !== "" || translatedFileName !== null) && (
                <button
                  type="button"
                  onClick={() => handleClear("translated")}
                  aria-label="Clear translated Markdown"
                  className="ml-auto inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                >
                  <CloseIcon />
                  Clear
                </button>
              )}
            </div>

            {translatedFileError !== null && (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300"
              >
                <AlertIcon />
                {translatedFileError}
              </p>
            )}
            {translatedTooLong && (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300"
              >
                <AlertIcon />
                Translated Markdown exceeds the {MAX_CHARS.toLocaleString()}{" "}
                character limit.
              </p>
            )}

            {dropTarget === "translated" && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2 z-10 flex items-center justify-center rounded-xl border-2 border-dashed border-cyan-400/70 bg-zinc-950/85 text-sm font-semibold text-cyan-300 backdrop-blur-sm"
              >
                Drop Markdown file to load
              </div>
            )}
          </div>
        </div>
      ) : null}

      {mountedGuide !== null && (
        <div hidden={activeGuide === null}>
          <GuidePanel
            guideId={mountedGuide}
            isActive={activeGuide !== null}
            onSelectGuide={handleSelectGuide}
            onClose={handleCloseGuide}
          />
        </div>
      )}

      <div hidden={guideVisible}>
        <div className="flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={handleValidate}
            disabled={!canValidate}
            className="group inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-linear-to-r from-cyan-400 via-cyan-500 to-teal-400 px-12 py-3.5 text-base font-bold text-zinc-950 shadow-[0_0_36px_-8px_rgba(34,211,238,0.75)] transition-all hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none sm:w-auto sm:min-w-56"
          >
            {status.kind === "loading" ? <SpinnerIcon /> : <SparkIcon />}
            {status.kind === "loading" ? "Validating..." : "Validate"}
          </button>
          <p className="flex flex-wrap items-center justify-center gap-1.5 text-center text-xs text-zinc-500">
            <kbd className="rounded border border-zinc-700 bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
              Ctrl
            </kbd>
            <span>+</span>
            <kbd className="rounded border border-zinc-700 bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
              Enter
            </kbd>
            <span>to validate · or drop a .md file onto a panel</span>
          </p>
        </div>
      </div>

      <div hidden={guideVisible}>
        <MarkdownEditorPanel
          source={source}
          translated={translated}
          isDisabled={status.kind === "loading"}
          onApply={handleApplyDraft}
        />
      </div>
    </div>
  );
}
