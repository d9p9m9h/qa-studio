import type { MermaidConfig } from "mermaid";
import {
  buildFontFaceCss,
  embedFontFaceCss,
  ensureDiagramFonts,
  DIAGRAM_FONT_FAMILY,
} from "./diagram-fonts";
import {
  getUnsupportedDiagramMessage,
  isSupportedMermaidDiagram,
} from "./mermaidDiagramType";

export const MAX_MERMAID_SOURCE_LENGTH = 20000;

// Security stays at Mermaid's strict level: labels are sanitized, click
// callbacks and HTML labels are off, so the output only contains SVG shapes
// and <text> elements that our own DOMPurify pass can inspect.
// `theme: "dark"` matches the guide panel; the default theme would draw dark
// text on the dark panel background.
const MERMAID_CONFIG: MermaidConfig = {
  startOnLoad: false,
  securityLevel: "strict",
  htmlLabels: false,
  theme: "dark",
  fontFamily: `"${DIAGRAM_FONT_FAMILY}", sans-serif`,
  flowchart: {
    htmlLabels: false,
    useMaxWidth: false,
  },
};

type MermaidApi = (typeof import("mermaid"))["default"];

let mermaidPromise: Promise<MermaidApi> | null = null;
let initializedPromise: Promise<MermaidApi> | null = null;
let fontCssPromise: Promise<string> | null = null;
let renderQueue: Promise<void> = Promise.resolve();
let renderCounter = 0;

function getMermaid(): Promise<MermaidApi> {
  if (mermaidPromise === null) {
    mermaidPromise = import("mermaid")
      .then((module) => module.default)
      .catch((error: unknown) => {
        mermaidPromise = null;
        throw error;
      });
  }
  return mermaidPromise;
}

function getFontCss(): Promise<string> {
  if (fontCssPromise === null) {
    fontCssPromise = ensureDiagramFonts()
      .then(buildFontFaceCss)
      .catch((error: unknown) => {
        fontCssPromise = null;
        throw error;
      });
  }
  return fontCssPromise;
}

/**
 * Mermaid is initialized exactly once per page session, after the Myanmar
 * fonts are registered so label measurement uses the real metrics.
 */
function getInitializedMermaid(): Promise<MermaidApi> {
  if (initializedPromise === null) {
    initializedPromise = (async () => {
      const [mermaid] = await Promise.all([getMermaid(), getFontCss()]);
      mermaid.initialize(MERMAID_CONFIG);
      return mermaid;
    })().catch((error: unknown) => {
      initializedPromise = null;
      throw error;
    });
  }
  return initializedPromise;
}

/**
 * Mermaid renders through temporary elements in the document. On failure it
 * can leave them behind, so any node carrying the render id is removed.
 */
function removeLeftoverNodes(id: string): void {
  if (typeof document === "undefined") return;
  // Mermaid's own cleanup uses the element id, the `d<id>` drawing container
  // and the `i<id>` measuring container.
  for (const candidate of [id, `d${id}`, `i${id}`]) {
    document.getElementById(candidate)?.remove();
  }
}

/**
 * Renders one Mermaid source string to a sanitized-ready SVG string.
 * Renders are serialized because Mermaid shares one global configuration and
 * uses document-level temporary nodes.
 */
export function renderMermaidSvg(source: string): Promise<string> {
  if (!isSupportedMermaidDiagram(source)) {
    return Promise.reject(new Error(getUnsupportedDiagramMessage(source)));
  }
  if (source.length > MAX_MERMAID_SOURCE_LENGTH) {
    return Promise.reject(
      new Error(
        `Diagram source is too large (maximum ${MAX_MERMAID_SOURCE_LENGTH.toLocaleString()} characters).`,
      ),
    );
  }

  const run = async (): Promise<string> => {
    const [mermaid, fontCss] = await Promise.all([
      getInitializedMermaid(),
      getFontCss(),
    ]);
    renderCounter += 1;
    const id = `qa-mermaid-diagram-${renderCounter}`;
    try {
      const { svg } = await mermaid.render(id, source);
      return embedFontFaceCss(svg, fontCss);
    } finally {
      removeLeftoverNodes(id);
    }
  };

  const result = renderQueue.then(run, run);
  // Keep the queue alive after a failed render so later blocks still run.
  renderQueue = result.then(
    () => undefined,
    () => undefined,
  );
  return result;
}
