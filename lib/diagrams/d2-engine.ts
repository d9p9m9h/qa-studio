import type { CompileOptions, D2 } from "@d2lang/d2";

// Noto Sans Myanmar static TTFs (v27, OFL-1.1) served as same-origin assets.
// D2 reads the bytes and embeds the fonts it uses inside the generated SVG.
const FONT_URLS = {
  regular: "/fonts/NotoSansMyanmar-Regular.ttf",
  semibold: "/fonts/NotoSansMyanmar-SemiBold.ttf",
  bold: "/fonts/NotoSansMyanmar-Bold.ttf",
} as const;

export const MAX_D2_SOURCE_LENGTH = 20000;

type D2Fonts = Pick<
  CompileOptions,
  "fontRegular" | "fontItalic" | "fontBold" | "fontSemibold"
>;

let d2Promise: Promise<D2> | null = null;
let fontsPromise: Promise<D2Fonts> | null = null;
let renderQueue: Promise<void> = Promise.resolve();

async function loadFont(url: string): Promise<Uint8Array> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Could not load diagram font (${response.status}).`);
  }
  return new Uint8Array(await response.arrayBuffer());
}

function getD2Instance(): Promise<D2> {
  if (d2Promise === null) {
    d2Promise = import("@d2lang/d2")
      .then(({ D2 }) => new D2())
      .catch((error: unknown) => {
        d2Promise = null;
        throw error;
      });
  }
  return d2Promise;
}

function getD2Fonts(): Promise<D2Fonts> {
  if (fontsPromise === null) {
    fontsPromise = Promise.all([
      loadFont(FONT_URLS.regular),
      loadFont(FONT_URLS.semibold),
      loadFont(FONT_URLS.bold),
    ])
      .then(([regular, semibold, bold]) => ({
        fontRegular: regular,
        fontSemibold: semibold,
        fontBold: bold,
        // Noto Sans Myanmar has no italic face; reuse regular so italic
        // labels still contain Myanmar glyphs instead of falling back.
        fontItalic: regular,
      }))
      .catch((error: unknown) => {
        fontsPromise = null;
        throw error;
      });
  }
  return fontsPromise;
}

/**
 * Renders one D2 source string to SVG using a single shared D2 instance.
 * Renders are queued so the wasm worker handles one request at a time.
 */
export function renderD2Svg(source: string): Promise<string> {
  if (source.length > MAX_D2_SOURCE_LENGTH) {
    return Promise.reject(
      new Error(
        `Diagram source is too large (maximum ${MAX_D2_SOURCE_LENGTH.toLocaleString()} characters).`,
      ),
    );
  }

  const run = async (): Promise<string> => {
    const [d2, fonts] = await Promise.all([getD2Instance(), getD2Fonts()]);
    return d2.renderSVG(source, {
      ...fonts,
      pad: 24,
      noXMLTag: true,
    });
  };

  const result = renderQueue.then(run, run);
  // Keep the queue alive after a failed render so later blocks still run.
  renderQueue = result.then(
    () => undefined,
    () => undefined,
  );
  return result;
}
