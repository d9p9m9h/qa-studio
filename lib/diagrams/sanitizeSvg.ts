import DOMPurify, { type Config } from "dompurify";

// D2 emits an SVG string containing a <style> block (needed for its embedded
// @font-face rules) plus shapes and text. DOMPurify is limited to the SVG
// profile; anything that can run script or load another document is removed.
// <style> must stay allowed or D2 diagrams lose their fonts and colours.
export const SVG_SANITIZE_CONFIG: Config = {
  USE_PROFILES: { svg: true, svgFilters: true },
  FORBID_TAGS: [
    "script",
    "foreignObject",
    "iframe",
    "object",
    "embed",
    "image",
    "use",
    "feImage",
    "a",
  ],
};

export function sanitizeSvg(svg: string): string {
  const clean = DOMPurify.sanitize(svg, SVG_SANITIZE_CONFIG);
  return typeof clean === "string" ? clean : "";
}

export function getSvgViewBoxSize(
  svg: string,
): { width: number; height: number } | null {
  const match = svg.match(
    /viewBox="\s*-?[\d.]+[\s,]+-?[\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)\s*"/,
  );
  if (!match) return null;
  const width = Math.round(Number(match[1]));
  const height = Math.round(Number(match[2]));
  if (!Number.isFinite(width) || !Number.isFinite(height)) return null;
  if (width <= 0 || height <= 0) return null;
  return { width, height };
}
