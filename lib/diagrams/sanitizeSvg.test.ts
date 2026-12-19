import { describe, expect, it } from "vitest";
import { getSvgViewBoxSize, sanitizeSvg } from "./sanitizeSvg";

const VALID_SVG = [
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-21 -21 254 86">',
  "<style>",
  "@font-face{font-family:d2-font;src:url(data:font/woff2;base64,AAAA)}",
  ".d2-svg{fill:#fff}",
  "</style>",
  '<g class="d2-svg"><rect width="254" height="86" fill="#FFFFFF"></rect>',
  '<text class="text-bold">မြန်မာ Label</text></g></svg>',
].join("");

describe("sanitizeSvg", () => {
  it("keeps D2 style, embedded font rules, text and viewBox", () => {
    const clean = sanitizeSvg(VALID_SVG);
    expect(clean).toContain("<svg");
    expect(clean).toContain('xmlns="http://www.w3.org/2000/svg"');
    expect(clean).toContain('viewBox="-21 -21 254 86"');
    expect(clean).toContain("<style>");
    expect(clean).toContain("@font-face");
    expect(clean).toContain("data:font/woff2;base64,AAAA");
    expect(clean).toContain("မြန်မာ Label");
    expect(clean).toContain("<rect");
    expect(clean).not.toContain("<script");
  });

  it("removes script tags and inline event handlers", () => {
    const clean = sanitizeSvg(
      '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script><rect width="10" height="10" onload="alert(2)" onclick="alert(3)" onerror="alert(4)"/></svg>',
    );
    expect(clean).not.toContain("script");
    expect(clean).not.toContain("onload");
    expect(clean).not.toContain("onclick");
    expect(clean).not.toContain("onerror");
    expect(clean).not.toContain("alert");
    expect(clean).toContain("<rect");
  });

  it("removes javascript: links and link wrappers", () => {
    const clean = sanitizeSvg(
      '<svg xmlns="http://www.w3.org/2000/svg"><a href="javascript:alert(1)"><text>x</text></a></svg>',
    );
    expect(clean).not.toContain("javascript:");
    expect(clean).not.toContain("alert");
    expect(clean).not.toContain("<a");
    expect(clean).toContain("<text>x</text>");
  });

  it("drops external image/use references", () => {
    const clean = sanitizeSvg(
      '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><image href="https://evil.example/a.png"/><image xlink:href="https://evil.example/b.png"/><use href="https://evil.example/s.svg#a"/><use href="#local"/><rect width="5" height="5"/></svg>',
    );
    expect(clean).not.toContain("evil.example");
    expect(clean).not.toContain("<image");
    expect(clean).not.toContain("<use");
    expect(clean).not.toContain("href");
    expect(clean).toContain("<rect");
  });

  it("removes foreignObject and the HTML inside it", () => {
    const clean = sanitizeSvg(
      '<svg xmlns="http://www.w3.org/2000/svg"><foreignObject><div xmlns="http://www.w3.org/1999/xhtml"><img src="x" onerror="alert(1)"/></div></foreignObject><rect width="5" height="5"/></svg>',
    );
    expect(clean).not.toContain("foreignObject");
    expect(clean).not.toContain("onerror");
    expect(clean).not.toContain("<div");
    expect(clean).not.toContain("<img");
    expect(clean).toContain("<rect");
  });
});

describe("getSvgViewBoxSize", () => {
  it("reads the width and height from negative-origin viewBoxes", () => {
    expect(getSvgViewBoxSize(VALID_SVG)).toEqual({ width: 254, height: 86 });
  });

  it("returns null for missing or invalid viewBoxes", () => {
    expect(getSvgViewBoxSize("<svg></svg>")).toBeNull();
    expect(getSvgViewBoxSize('<svg viewBox="0 0 0 10"></svg>')).toBeNull();
  });
});
