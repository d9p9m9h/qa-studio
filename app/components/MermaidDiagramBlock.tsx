"use client";

import { useEffect, useState } from "react";
import { useDeferredDiagram } from "@/lib/diagrams/useDeferredDiagram";
import {
  getUnsupportedDiagramMessage,
  isSupportedMermaidDiagram,
} from "@/lib/diagrams/mermaidDiagramType";

type MermaidDiagramBlockProps = {
  source: string;
  /** Nearest guide heading; used to give the rendered image a useful alt. */
  title?: string;
};

// Keep huge diagrams at their natural size so they scroll inside their own
// container instead of widening the guide page.
const IMG_STYLE = { maxWidth: "none" } as const;

function getImageAlt(title: string | undefined): string {
  const clean = title?.replace(/\s+/g, " ").trim() ?? "";
  if (clean === "") return "Mermaid diagram rendered from this guide block";
  const short =
    clean.length > 64 ? `${clean.slice(0, 61).trimEnd()}...` : clean;
  return `Mermaid diagram: ${short}`;
}

type DiagramState =
  | { status: "loading" }
  | { status: "empty" }
  | { status: "error"; message: string }
  | {
      status: "success";
      url: string;
      width: number | null;
      height: number | null;
    };

type SourceResult = {
  source: string;
  state: DiagramState;
};

export default function MermaidDiagramBlock({
  source,
  title,
}: MermaidDiagramBlockProps) {
  const alt = getImageAlt(title);
  const { ref: blockRef, visible } = useDeferredDiagram();
  // The result is keyed by source, so changing source immediately shows the
  // loading state without a synchronous setState inside the effect.
  const [result, setResult] = useState<SourceResult | null>(null);
  const state: DiagramState =
    result !== null && result.source === source
      ? result.state
      : { status: "loading" };

  useEffect(() => {
    if (!visible) return;

    if (source.trim() === "") {
      const timer = window.setTimeout(
        () => setResult({ source, state: { status: "empty" } }),
        0,
      );
      return () => window.clearTimeout(timer);
    }

    // Unsupported diagram types are rejected before the Mermaid chunk is
    // downloaded; the source stays visible next to the message.
    if (!isSupportedMermaidDiagram(source)) {
      const timer = window.setTimeout(
        () =>
          setResult({
            source,
            state: {
              status: "error",
              message: getUnsupportedDiagramMessage(source),
            },
          }),
        0,
      );
      return () => window.clearTimeout(timer);
    }

    let cancelled = false;
    let objectUrl: string | null = null;

    void (async () => {
      try {
        // Mermaid + DOMPurify are only downloaded when a Mermaid block mounts.
        const [{ renderMermaidSvg }, { sanitizeSvg, getSvgViewBoxSize }] =
          await Promise.all([
            import("@/lib/diagrams/mermaid-engine"),
            import("@/lib/diagrams/sanitizeSvg"),
          ]);
        if (cancelled) return;

        const rawSvg = await renderMermaidSvg(source);
        if (cancelled) return;

        const cleanSvg = sanitizeSvg(rawSvg);
        if (!cleanSvg.trimStart().startsWith("<svg")) {
          throw new Error("The diagram renderer returned an empty SVG.");
        }
        const size = getSvgViewBoxSize(cleanSvg);
        const blob = new Blob([cleanSvg], { type: "image/svg+xml" });
        objectUrl = URL.createObjectURL(blob);
        if (cancelled) {
          URL.revokeObjectURL(objectUrl);
          objectUrl = null;
          return;
        }

        setResult({
          source,
          state: {
            status: "success",
            url: objectUrl,
            width: size?.width ?? null,
            height: size?.height ?? null,
          },
        });
      } catch (error) {
        if (cancelled) return;
        setResult({
          source,
          state: {
            status: "error",
            message:
              error instanceof Error && error.message !== ""
                ? error.message
                : "Could not render this Mermaid diagram.",
          },
        });
      }
    })();

    return () => {
      cancelled = true;
      if (objectUrl !== null) {
        URL.revokeObjectURL(objectUrl);
        objectUrl = null;
      }
    };
  }, [source, visible]);

  if (state.status === "loading") {
    return (
      <div
        ref={blockRef}
        data-mermaid-block=""
        data-mermaid-state="loading"
        aria-busy="true"
        className="my-4 rounded-xl border border-dashed border-zinc-700/80 bg-zinc-950/40 px-4 py-6 text-center text-xs text-zinc-500"
      >
        Rendering Mermaid diagram...
      </div>
    );
  }

  if (state.status === "success") {
    return (
      <div
        ref={blockRef}
        data-mermaid-block=""
        data-mermaid-state="success"
        className="studio-scroll my-4 max-w-full overflow-x-auto rounded-xl border border-zinc-800/80 bg-zinc-950/60 p-3"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- SVG is rendered to a Blob URL and must not be inlined. */}
        <img
          src={state.url}
          alt={alt}
          width={state.width ?? undefined}
          height={state.height ?? undefined}
          style={IMG_STYLE}
          className="block h-auto"
        />
      </div>
    );
  }

  const message =
    state.status === "empty"
      ? "This Mermaid block is empty."
      : `Mermaid render error: ${state.message}`;

  return (
    <div
      ref={blockRef}
      data-mermaid-block=""
      data-mermaid-state={state.status}
      className="my-4 flex flex-col gap-3 rounded-xl border border-zinc-800/80 bg-zinc-950/40 p-3"
    >
      <p role="alert" className="text-xs leading-5 text-red-300">
        {message}
      </p>
      <pre className="studio-scroll max-w-full overflow-x-auto rounded-lg border border-zinc-800/80 bg-zinc-950/70 p-3 text-[11px] leading-5 text-zinc-300">
        <code>{source}</code>
      </pre>
    </div>
  );
}
