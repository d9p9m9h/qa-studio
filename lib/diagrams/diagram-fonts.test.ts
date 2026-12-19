import { describe, expect, it } from "vitest";
import { buildFontFaceCss, embedFontFaceCss } from "./diagram-fonts";

describe("buildFontFaceCss", () => {
  it("builds trusted @font-face rules with embedded data URIs", () => {
    const css = buildFontFaceCss([
      { weight: 400, base64: "AAAA" },
      { weight: 700, base64: "BBBB" },
    ]);
    expect(css).toContain(
      '@font-face{font-family:"Noto Sans Myanmar";font-style:normal;font-weight:400;src:url(data:font/ttf;base64,AAAA) format("truetype");}',
    );
    expect(css).toContain("font-weight:700");
  });

  it("returns an empty string when there are no fonts", () => {
    expect(buildFontFaceCss([])).toBe("");
  });
});

describe("embedFontFaceCss", () => {
  it("inserts the style element right after the opening svg tag", () => {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><g></g></svg>';
    const result = embedFontFaceCss(svg, "/*css*/");
    expect(result).toBe(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><style>/*css*/</style><g></g></svg>',
    );
  });

  it("leaves the svg untouched when there is no css or no svg tag", () => {
    const svg = '<svg viewBox="0 0 10 10"></svg>';
    expect(embedFontFaceCss(svg, "")).toBe(svg);
    expect(embedFontFaceCss("not svg", "/*css*/")).toBe("not svg");
  });
});
