import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { unified } from "unified";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import rehypeSanitize from "rehype-sanitize";
import rehypeD2Blocks, { D2_BLOCK_CLASS, getCodeLanguage } from "./rehypeD2Blocks";
import rehypeMermaidBlocks, { MERMAID_BLOCK_CLASS } from "./rehypeMermaidBlocks";

type HastNode = {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
  value?: string;
};

async function toHast(
  markdown: string,
  { withD2 = false }: { withD2?: boolean } = {},
): Promise<HastNode> {
  const processor = unified().use(remarkParse).use(remarkGfm);
  processor.use(remarkRehype as never).use(rehypeSanitize as never);
  if (withD2) processor.use(rehypeD2Blocks as never);
  processor.use(rehypeMermaidBlocks as never);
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

function isMarker(node: HastNode, className: string): boolean {
  const tokens = node.properties?.className;
  return (
    Array.isArray(tokens) &&
    tokens.includes(className) &&
    !(node.children ?? []).some((child) => child.tagName === "code")
  );
}

function countMarkers(tree: HastNode, className: string): number {
  let count = 0;
  walk(tree, (node) => {
    if (isMarker(node, className)) count += 1;
  });
  return count;
}

describe("rehypeMermaidBlocks", () => {
  it("replaces a top-level mermaid block with a source marker and heading title", async () => {
    const tree = await toHast(
      "## 19. Mermaid Flowcharts\n\n```mermaid\nflowchart LR\n  A --> B\n```\n",
    );
    const markers: HastNode[] = [];
    walk(tree, (node) => {
      if (isMarker(node, MERMAID_BLOCK_CLASS)) markers.push(node);
    });
    expect(markers).toHaveLength(1);
    expect(markers[0].properties).toEqual({
      className: [MERMAID_BLOCK_CLASS],
      dataMermaidTitle: "19. Mermaid Flowcharts",
    });
    expect(markers[0].children).toEqual([
      { type: "text", value: "flowchart LR\n  A --> B\n" },
    ]);
  });

  it("leaves d2 and other languages as code blocks", async () => {
    const tree = await toHast(
      "```d2\na -> b\n```\n\n```js\nconst a = 1;\n```\n",
      { withD2: true },
    );
    let d2Markers = 0;
    let mermaidMarkers = 0;
    const codeLangs: string[] = [];
    walk(tree, (node) => {
      if (isMarker(node, D2_BLOCK_CLASS)) d2Markers += 1;
      if (isMarker(node, MERMAID_BLOCK_CLASS)) mermaidMarkers += 1;
      if (node.tagName === "code") {
        const lang = getCodeLanguage(node.properties);
        if (lang !== null) codeLangs.push(lang);
      }
    });
    expect(d2Markers).toBe(1);
    expect(mermaidMarkers).toBe(0);
    expect(codeLangs).toEqual(["js"]);
  });

  it("does not treat a mermaid sample nested inside a ````markdown block as a diagram", async () => {
    const markdown = [
      "````markdown",
      "```mermaid",
      "flowchart TD",
      "  A --> B",
      "```",
      "````",
      "",
      "```mermaid",
      "flowchart LR",
      "  C --> D",
      "```",
      "",
    ].join("\n");
    const tree = await toHast(markdown);
    expect(countMarkers(tree, MERMAID_BLOCK_CLASS)).toBe(1);

    const codeLangs: string[] = [];
    const codeText: string[] = [];
    walk(tree, (node) => {
      if (node.tagName !== "code") return;
      codeLangs.push(getCodeLanguage(node.properties) ?? "");
      codeText.push((node.children ?? []).map((c) => c.value ?? "").join(""));
    });
    expect(codeLangs).toEqual(["markdown"]);
    expect(codeText[0]).toContain("```mermaid");
    expect(codeText[0]).toContain("flowchart TD");
  });

  it("converts the real guide's 8 top-level mermaid blocks and skips the nested sample", async () => {
    const markdown = readFileSync(
      resolve(process.cwd(), "content/guides/diagram-syntax-guide.md"),
      "utf8",
    );
    const tree = await toHast(markdown, { withD2: true });

    expect(countMarkers(tree, MERMAID_BLOCK_CLASS)).toBe(8);
    expect(countMarkers(tree, D2_BLOCK_CLASS)).toBe(22);

    const remaining: string[] = [];
    walk(tree, (node) => {
      if (node.tagName !== "code") return;
      const lang = getCodeLanguage(node.properties);
      if (lang === "mermaid" || lang === "d2") remaining.push(lang);
    });
    expect(remaining).toEqual([]);

    const rawFences = (markdown.match(/^\s*```+\s*mermaid\s*$/gm) ?? []).length;
    expect(rawFences).toBe(9);
  });

  it("keeps the marker title for every real guide mermaid block", async () => {
    const markdown = readFileSync(
      resolve(process.cwd(), "content/guides/diagram-syntax-guide.md"),
      "utf8",
    );
    const tree = await toHast(markdown);
    const titles: unknown[] = [];
    walk(tree, (node) => {
      if (isMarker(node, MERMAID_BLOCK_CLASS)) {
        titles.push(node.properties?.dataMermaidTitle);
      }
    });
    expect(titles).toHaveLength(8);
    expect(
      titles.every(
        (title) => typeof title === "string" && title.trim().length > 0,
      ),
    ).toBe(true);
  });
});
