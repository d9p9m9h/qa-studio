import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { unified } from "unified";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import rehypeSanitize from "rehype-sanitize";
import rehypeD2Blocks, {
  D2_BLOCK_CLASS,
  getCodeLanguage,
} from "./rehypeD2Blocks";

type HastNode = {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
  value?: string;
};

async function toHast(markdown: string): Promise<HastNode> {
  const processor = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype as never)
    .use(rehypeSanitize as never)
    .use(rehypeD2Blocks as never);
  // unified resolves to a VFile; the compiler keeps the transformed hast tree
  // in `result` instead of serializing it back to HTML.
  processor.compiler = (tree: unknown) => tree as string;
  const file = await processor.process(markdown);
  const tree = file.result as unknown as HastNode | undefined;
  if (tree === undefined) throw new Error("Pipeline produced no tree");
  return tree;
}

function walk(node: HastNode, visit: (node: HastNode) => void): void {
  visit(node);
  for (const child of node.children ?? []) walk(child, visit);
}

function findPreWithCode(tree: HastNode): HastNode[] {
  const preBlocks: HastNode[] = [];
  walk(tree, (node) => {
    if (node.tagName !== "pre") return;
    const hasCode = (node.children ?? []).some(
      (child) => child.tagName === "code",
    );
    if (hasCode) preBlocks.push(node);
  });
  return preBlocks;
}

function isD2Marker(node: HastNode): boolean {
  const tokens = node.properties?.className;
  return (
    Array.isArray(tokens) &&
    tokens.includes(D2_BLOCK_CLASS) &&
    !(node.children ?? []).some((child) => child.tagName === "code")
  );
}

describe("getCodeLanguage", () => {
  it("reads the language token from array or string class names", () => {
    expect(getCodeLanguage({ className: ["language-d2"] })).toBe("d2");
    expect(getCodeLanguage({ className: "language-D2" })).toBe("d2");
    expect(getCodeLanguage({ className: "foo language-markdown" })).toBe(
      "markdown",
    );
  });

  it("returns null when there is no language class", () => {
    expect(getCodeLanguage({ className: ["d2"] })).toBeNull();
    expect(getCodeLanguage({ className: [] })).toBeNull();
    expect(getCodeLanguage(undefined)).toBeNull();
  });
});

describe("rehypeD2Blocks", () => {
  it("replaces a top-level d2 code block with a source marker", async () => {
    const tree = await toHast("# အခန်း ၁\n\n```d2\na -> b: Hello\n```\n");
    const markers: HastNode[] = [];
    walk(tree, (node) => {
      if (isD2Marker(node)) markers.push(node);
    });
    expect(markers).toHaveLength(1);
    expect(markers[0].properties).toEqual({
      className: [D2_BLOCK_CLASS],
      dataD2Title: "အခန်း ၁",
    });
    expect(markers[0].children).toEqual([
      { type: "text", value: "a -> b: Hello\n" },
    ]);
    expect(findPreWithCode(tree)).toHaveLength(0);
  });

  it("uses the nearest heading as the marker's title", async () => {
    const markdown = [
      "# First",
      "",
      "```d2",
      "a -> b",
      "```",
      "",
      "## Second",
      "",
      "```d2",
      "c -> d",
      "```",
      "",
    ].join("\n");
    const tree = await toHast(markdown);
    const markers: HastNode[] = [];
    walk(tree, (node) => {
      if (isD2Marker(node)) markers.push(node);
    });
    expect(markers.map((marker) => marker.properties?.dataD2Title)).toEqual([
      "First",
      "Second",
    ]);
  });

  it("leaves mermaid blocks and other languages as code", async () => {
    const tree = await toHast(
      "```mermaid\nflowchart TD\n  A --> B\n```\n\n```js\nconst a = 1;\n```\n",
    );
    const codePre = findPreWithCode(tree);
    expect(codePre).toHaveLength(2);
    const langs = codePre.map((pre) => {
      const code = (pre.children ?? []).find((c) => c.tagName === "code");
      return getCodeLanguage(code?.properties);
    });
    expect(langs).toEqual(["mermaid", "js"]);
    let markers = 0;
    walk(tree, (node) => {
      if (isD2Marker(node)) markers += 1;
    });
    expect(markers).toBe(0);
  });

  it("does not treat a d2 sample nested inside a ````markdown block as a diagram", async () => {
    const markdown = [
      "````markdown",
      "```d2",
      "User -> QA Studio: Submit Markdown",
      "```",
      "````",
      "",
      "```d2",
      "x -> y",
      "```",
      "",
    ].join("\n");
    const tree = await toHast(markdown);
    const markers: HastNode[] = [];
    walk(tree, (node) => {
      if (isD2Marker(node)) markers.push(node);
    });
    expect(markers).toHaveLength(1);
    expect(markers[0].children).toEqual([
      { type: "text", value: "x -> y\n" },
    ]);

    const codePre = findPreWithCode(tree);
    expect(codePre).toHaveLength(1);
    const code = (codePre[0].children ?? []).find(
      (child) => child.tagName === "code",
    );
    expect(getCodeLanguage(code?.properties)).toBe("markdown");
    const raw = code?.children?.map((child) => child.value ?? "").join("") ?? "";
    expect(raw).toContain("```d2");
    expect(raw).toContain("User -> QA Studio: Submit Markdown");
  });

  it("renders the real diagram guide's 22 top-level d2 blocks and skips the nested sample", async () => {
    const markdown = readFileSync(
      resolve(process.cwd(), "content/guides/diagram-syntax-guide.md"),
      "utf8",
    );
    const tree = await toHast(markdown);
    let markers = 0;
    let remainingD2 = 0;
    const codeLangs: string[] = [];
    const titles: unknown[] = [];

    walk(tree, (node) => {
      if (isD2Marker(node)) {
        markers += 1;
        titles.push(node.properties?.dataD2Title);
      }
      if (node.tagName === "code") {
        const lang = getCodeLanguage(node.properties);
        if (lang !== null) codeLangs.push(lang);
        if (lang === "d2") remainingD2 += 1;
      }
    });

    const rawFenceCount = (
      markdown.match(/^\s*```+\s*d2\s*$/gm) ?? []
    ).length;
    expect(rawFenceCount).toBe(23);
    expect(markers).toBe(22);
    expect(remainingD2).toBe(0);
    expect(
      titles.every(
        (title) => typeof title === "string" && title.trim().length > 0,
      ),
    ).toBe(true);
    // The guide has 9 mermaid fence lines; one is the nested sample.
    expect(codeLangs.filter((lang) => lang === "mermaid")).toHaveLength(8);
  });
});
