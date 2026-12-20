"use client";

import { memo, useEffect, useRef, useState, type ReactNode } from "react";
import MarkdownPreview, {
  type MarkdownPreviewProps,
} from "@uiw/react-markdown-preview";
import rehypeSanitize from "rehype-sanitize";
import type { PluggableList } from "unified";
import markdownGuide from "@/content/guides/markdown-syntax-guide.md";
import diagramGuide from "@/content/guides/diagram-syntax-guide.md";
import rehypeD2Blocks, { D2_BLOCK_CLASS } from "@/lib/diagrams/rehypeD2Blocks";
import rehypeMermaidBlocks, {
  MERMAID_BLOCK_CLASS,
} from "@/lib/diagrams/rehypeMermaidBlocks";
import D2DiagramBlock from "./D2DiagramBlock";
import MermaidDiagramBlock from "./MermaidDiagramBlock";
import { GUIDE_TABS, GUIDE_TITLES, type GuideId } from "./guide-catalog";

// The Markdown text is imported at build time and this module is only loaded
// after the user opens a guide, so the content adds no initial page weight and
// no runtime network request.
const GUIDE_SOURCES: Record<GuideId, string> = {
  markdown: markdownGuide,
  diagram: diagramGuide,
};

// Hoisted so the plugin list keeps the same identity on every render.
// rehype-sanitize runs first; the diagram plugins then replace d2 and mermaid
// code blocks before the preview's built-in rehype-prism-plus plugin runs last.
const REHYPE_PLUGINS: PluggableList = [
  [rehypeSanitize],
  [rehypeD2Blocks],
  [rehypeMermaidBlocks],
];

type GuidePreProps = React.ComponentPropsWithoutRef<"pre"> & {
  node?: unknown;
  "data-d2-title"?: string;
  "data-mermaid-title"?: string;
};

function textOf(value: ReactNode): string {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.map(textOf).join("");
  return "";
}

function GuidePre({
  node,
  className,
  children,
  "data-d2-title": d2Title,
  "data-mermaid-title": mermaidTitle,
  ...props
}: GuidePreProps) {
  // react-markdown passes the hast node; it must not reach the DOM element.
  void node;
  const classTokens = className?.split(/\s+/) ?? [];
  if (classTokens.includes(D2_BLOCK_CLASS)) {
    return (
      <D2DiagramBlock
        source={textOf(children)}
        title={typeof d2Title === "string" ? d2Title : undefined}
      />
    );
  }
  if (classTokens.includes(MERMAID_BLOCK_CLASS)) {
    return (
      <MermaidDiagramBlock
        source={textOf(children)}
        title={typeof mermaidTitle === "string" ? mermaidTitle : undefined}
      />
    );
  }
  return (
    <pre className={className} {...props}>
      {children}
    </pre>
  );
}

const GUIDE_COMPONENTS: NonNullable<MarkdownPreviewProps["components"]> = {
  pre: GuidePre,
};

const GuideContent = memo(function GuideContent({
  guideId,
}: {
  guideId: GuideId;
}) {
  return (
    <MarkdownPreview
      source={GUIDE_SOURCES[guideId]}
      rehypePlugins={REHYPE_PLUGINS}
      components={GUIDE_COMPONENTS}
      wrapperElement={{ "data-color-mode": "dark" }}
      className="guide-preview"
    />
  );
});

function BackIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      className="size-3.5"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M10 5l-7 7 7 7M3 12h18"
      />
    </svg>
  );
}

function FullscreenEnterIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      className="size-3.5"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"
      />
    </svg>
  );
}

function FullscreenExitIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      className="size-3.5"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"
      />
    </svg>
  );
}

type GuidePanelProps = {
  guideId: GuideId;
  isActive: boolean;
  onSelectGuide: (id: GuideId) => void;
  onClose: () => void;
};

export default function GuidePanel({
  guideId,
  isActive,
  onSelectGuide,
  onClose,
}: GuidePanelProps) {
  const panelRef = useRef<HTMLElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleFullscreen = () => {
    setIsFullscreen((prev) => !prev);
  };

  // Move keyboard focus into the preview whenever it becomes visible so Escape
  // and Tab work right away, without scrolling the page on mount.
  useEffect(() => {
    if (!isActive) return;
    panelRef.current?.focus({ preventScroll: true });
  }, [isActive]);

  return (
    <section
      ref={panelRef}
      tabIndex={-1}
      aria-label={isFullscreen ? "Guide preview (fullscreen)" : "Guide preview"}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          if (isFullscreen) {
            setIsFullscreen(false);
          } else {
            onClose();
          }
        }
      }}
      className={`overflow-hidden bg-zinc-900/50 shadow-xl shadow-black/25 backdrop-blur-sm focus:outline-none ${isFullscreen ? "fixed inset-0 z-50 flex flex-col rounded-none border-0 bg-zinc-900/95" : "rounded-2xl border border-zinc-800/80"}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800/80 px-4 py-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setIsFullscreen(false);
              onClose();
            }}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-zinc-700/70 bg-zinc-950/60 px-3 py-1.5 text-xs font-semibold text-zinc-300 transition-colors hover:border-cyan-400/60 hover:text-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900"
          >
            <BackIcon />
            Editors
          </button>
          <div className="flex min-w-0 flex-col">
            <h2 className="truncate text-sm font-semibold text-zinc-100">
              {GUIDE_TITLES[guideId]}
            </h2>
            <span className="text-[11px] text-zinc-500">
              Documentation · read only
            </span>
          </div>
        </div>

        <div
          role="group"
          aria-label="Choose a guide"
          className="flex items-center gap-1 rounded-full border border-zinc-700/70 bg-zinc-950/60 p-1"
        >
          {GUIDE_TABS.map((tab) => {
            const isActive = tab.id === guideId;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => onSelectGuide(tab.id)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                  isActive
                    ? "bg-cyan-500/15 text-cyan-300"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={toggleFullscreen}
          aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
          className="shrink-0 rounded-full border border-zinc-700/70 bg-zinc-950/60 px-3 py-1.5 text-xs font-semibold text-zinc-300 transition-colors hover:border-cyan-400/60 hover:text-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900"
        >
          {isFullscreen ? <FullscreenExitIcon /> : <FullscreenEnterIcon />}
        </button>
      </div>

      {/* Keyed by guide so switching guides resets the scroll position and
          remounts the preview (blocks return to source); closing and reopening
          the same guide keeps the memoized subtree. */}
      <div
        key={guideId}
        className={`studio-scroll overflow-y-auto px-4 py-5 sm:px-6 ${isFullscreen ? "min-h-0 flex-1" : "max-h-[70vh]"}`}
      >
        <GuideContent guideId={guideId} />
      </div>

      {guideId === "diagram" && (
        <p className="border-t border-zinc-800/80 px-4 py-2.5 text-[11px] text-zinc-500 sm:px-6">
          D2 and Mermaid blocks show their source. Use Render diagram on a
          block to draw it in your browser. Other code blocks stay as plain
          code.
        </p>
      )}
    </section>
  );
}
