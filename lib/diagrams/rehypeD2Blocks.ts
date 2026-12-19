import type { Plugin } from "unified";

export const D2_BLOCK_CLASS = "d2-diagram-block";

const HEADING_TAGS = new Set(["h1", "h2", "h3", "h4", "h5", "h6"]);

type HastNode = {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
  value?: string;
};

function getClassTokens(value: unknown): string[] {
  if (typeof value === "string") return value.split(/\s+/).filter(Boolean);
  if (Array.isArray(value)) return value.flatMap(getClassTokens);
  return [];
}

/**
 * Returns the language token from a code element's class list, e.g.
 * `["language-d2"]` -> `"d2"`. Only the exact `language-*` token is used, so
 * the text inside a ````markdown sample is never mistaken for a d2 block.
 */
export function getCodeLanguage(
  properties: Record<string, unknown> | undefined,
): string | null {
  const token = getClassTokens(properties?.className).find((value) =>
    value.startsWith("language-"),
  );
  return token ? token.slice("language-".length).toLowerCase() : null;
}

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
      if (code && getCodeLanguage(code.properties) === "d2") {
        // Replace the whole pre/code pair with a marker so the source code is
        // no longer a code block. Runs before rehype-prism-plus, which skips
        // this marker because it has no <code> child. The nearest heading is
        // kept as the diagram's short description (alt text).
        children[index] = {
          type: "element",
          tagName: "pre",
          properties: {
            className: [D2_BLOCK_CLASS],
            ...(currentHeading !== ""
              ? { dataD2Title: currentHeading }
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
 * Rehype plugin: find fenced code blocks whose language is exactly `d2` and
 * mark them for the diagram component instead of showing source code.
 * It must be placed after rehype-sanitize and before the internal Prism plugin.
 */
const rehypeD2Blocks: Plugin<[], HastNode> = () => (tree) => {
  transformChildren(tree, "");
};

export default rehypeD2Blocks;
