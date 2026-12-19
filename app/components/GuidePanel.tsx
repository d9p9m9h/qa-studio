"use client";

import { useEffect, useRef } from "react";
import MarkdownPreview from "@uiw/react-markdown-preview";
import rehypeSanitize from "rehype-sanitize";
import type { PluggableList } from "unified";
import markdownGuide from "@/content/guides/markdown-syntax-guide.md";
import diagramGuide from "@/content/guides/diagram-syntax-guide.md";
import { GUIDE_TABS, GUIDE_TITLES, type GuideId } from "./guide-catalog";

// The Markdown text is imported at build time and this module is only loaded
// after the user opens a guide, so the content adds no initial page weight and
// no runtime network request.
const GUIDE_SOURCES: Record<GuideId, string> = {
  markdown: markdownGuide,
  diagram: diagramGuide,
};

// Hoisted so the plugin list keeps the same identity on every render.
const REHYPE_PLUGINS: PluggableList = [[rehypeSanitize]];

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

type GuidePanelProps = {
  guideId: GuideId;
  onSelectGuide: (id: GuideId) => void;
  onClose: () => void;
};

export default function GuidePanel({
  guideId,
  onSelectGuide,
  onClose,
}: GuidePanelProps) {
  const panelRef = useRef<HTMLElement>(null);

  // Move keyboard focus into the preview when it appears so Escape and Tab
  // work right away, without scrolling the page on mount.
  useEffect(() => {
    panelRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <section
      ref={panelRef}
      tabIndex={-1}
      aria-label="Guide preview"
      onKeyDown={(event) => {
        if (event.key === "Escape") onClose();
      }}
      className="overflow-hidden rounded-2xl border border-zinc-800/80 bg-zinc-900/50 shadow-xl shadow-black/25 backdrop-blur-sm focus:outline-none"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800/80 px-4 py-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onClose}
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
      </div>

      <div className="studio-scroll max-h-[70vh] overflow-y-auto px-4 py-5 sm:px-6">
        <MarkdownPreview
          source={GUIDE_SOURCES[guideId]}
          rehypePlugins={REHYPE_PLUGINS}
          wrapperElement={{ "data-color-mode": "dark" }}
          className="guide-preview"
        />
      </div>

      {guideId === "diagram" && (
        <p className="border-t border-zinc-800/80 px-4 py-2.5 text-[11px] text-zinc-500 sm:px-6">
          Diagram blocks are shown as plain code in this preview; D2 and Mermaid
          rendering is not enabled yet.
        </p>
      )}
    </section>
  );
}
