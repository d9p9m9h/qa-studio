// Noto Sans Myanmar static TTFs (v27, OFL-1.1) served as same-origin assets.
// Mermaid draws labels as SVG <text>, and an SVG shown through <img> cannot use
// the page's fonts, so the same bytes are embedded into each rendered SVG.
export const DIAGRAM_FONT_FAMILY = "Noto Sans Myanmar";

const FONT_FILES = [
  { url: "/fonts/NotoSansMyanmar-Regular.ttf", weight: 400 },
  { url: "/fonts/NotoSansMyanmar-Bold.ttf", weight: 700 },
] as const;

export type DiagramFontFace = { weight: number; base64: string };

let fontDataPromise: Promise<DiagramFontFace[]> | null = null;

async function loadFontBytes(url: string): Promise<ArrayBuffer> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Could not load diagram font (${response.status}).`);
  }
  return response.arrayBuffer();
}

function toBase64(bytes: Uint8Array): string {
  const chunkSize = 0x8000;
  let binary = "";
  for (let index = 0; index < bytes.length; index += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunkSize));
  }
  return btoa(binary);
}

/**
 * Registers the fonts on the page so Mermaid measures and lays out labels with
 * the real Myanmar metrics. Without this the text is measured with a fallback
 * font and later overflows its box once the embedded font is used.
 */
async function registerPageFonts(
  entries: readonly { url: string; weight: number; bytes: ArrayBuffer }[],
): Promise<void> {
  if (typeof document === "undefined" || typeof FontFace === "undefined") {
    return;
  }
  await Promise.all(
    entries.map(async ({ weight, bytes }) => {
      const face = new FontFace(DIAGRAM_FONT_FAMILY, bytes, {
        weight: String(weight),
        style: "normal",
      });
      document.fonts.add(face);
      await face.load();
    }),
  );
}

/**
 * Loads and caches the font bytes (and base64 form) once per page session.
 */
export function ensureDiagramFonts(): Promise<DiagramFontFace[]> {
  if (fontDataPromise === null) {
    fontDataPromise = Promise.all(
      FONT_FILES.map(async ({ url, weight }) => ({
        weight,
        url,
        bytes: await loadFontBytes(url),
      })),
    )
      .then(async (entries) => {
        await registerPageFonts(entries);
        return entries.map(({ weight, bytes }) => ({
          weight,
          base64: toBase64(new Uint8Array(bytes)),
        }));
      })
      .catch((error: unknown) => {
        fontDataPromise = null;
        throw error;
      });
  }
  return fontDataPromise;
}

/** Builds the `@font-face` rules embedded inside the rendered SVG. */
export function buildFontFaceCss(fonts: DiagramFontFace[]): string {
  return fonts
    .map(
      ({ weight, base64 }) =>
        `@font-face{font-family:"${DIAGRAM_FONT_FAMILY}";font-style:normal;font-weight:${weight};src:url(data:font/ttf;base64,${base64}) format("truetype");}`,
    )
    .join("");
}

/**
 * Inserts a trusted `<style>` element (our own font CSS only, no user input)
 * right after the opening `<svg>` tag. DOMPurify keeps `<style>` and data URIs,
 * so the result is still sanitized afterwards.
 */
export function embedFontFaceCss(svg: string, css: string): string {
  if (css === "") return svg;
  const openTag = svg.match(/<svg\b[^>]*>/i);
  if (openTag === null || openTag.index === undefined) return svg;
  const insertAt = openTag.index + openTag[0].length;
  return `${svg.slice(0, insertAt)}<style>${css}</style>${svg.slice(insertAt)}`;
}
