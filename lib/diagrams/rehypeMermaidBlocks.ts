import type { Plugin } from "unified";
import { getCodeLanguage } from "./rehypeD2Blocks";

export const MERMAID_BLOCK_CLASS = "mermaid-diagram-block";

const HEADING_TAGS = new Set(["h1", "h2", "h3", "h4", "h5", "h6"]);

type HastNode = {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
  value?: string;
};

function getText(node: HastNode): string {
  if (node.type === "text") return node.value ?? "";
  return (node.children ?? []).map(getText).join("");
}

function transformChildren(parent: HastNode, heading: string): void {
  const children = parent.children;
  if (!children) return;
  let currentHeading = heading;

  for (let index = 0; index < children.length; index += 1) {
    const child = children[index];
    if (
      child.type === "element" &&
      child.tagName &&
      HEADING_TAGS.has(child.tagName)
    ) {
      const headingText = getText(child).replace(/\s+/g, " ").trim();
      if (headingText !== "") currentHeading = headingText;
      transformChildren(child, currentHeading);
      continue;
    }

    if (child.type === "element" && child.tagName === "pre") {
      const code = child.children?.find(
        (grandchild) =>
          grandchild.type === "element" && grandchild.tagName === "code",
      );
      if (code && getCodeLanguage(code.properties) === "mermaid") {
        // Replace the whole pre/code pair with a marker so the source is no
        // longer a code block. Runs before rehype-prism-plus, which skips this
        // marker because it has no <code> child. The nearest heading is kept
        // as the diagram's short description (alt text).
        children[index] = {
          type: "element",
          tagName: "pre",
          properties: {
            className: [MERMAID_BLOCK_CLASS],
            ...(currentHeading !== ""
              ? { dataMermaidTitle: currentHeading }
              : {}),
          },
          children: [{ type: "text", value: getText(code) }],
        };
        continue;
      }
    }
    transformChildren(child, currentHeading);
  }
}

/**
 * Rehype plugin: find fenced code blocks whose language is exactly `mermaid`
 * and mark them for the diagram component instead of showing source code.
 * It must be placed after rehype-sanitize and before the internal Prism plugin.
 */
const rehypeMermaidBlocks: Plugin<[], HastNode> = () => (tree) => {
  transformChildren(tree, "");
};

export default rehypeMermaidBlocks;
