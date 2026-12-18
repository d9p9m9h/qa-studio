import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import type { Node, Parent, Root } from "mdast";

const processor = unified().use(remarkParse).use(remarkGfm);

export function parseMarkdown(text: string): Root {
  return processor.parse(text);
}

// True when the node has a children array (for example Root, Heading, Link).
export function isParent(node: Node): node is Parent {
  return "children" in node && Array.isArray(node.children);
}

export function collectNodes(tree: Root, type: string): Node[] {
  const found: Node[] = [];

  function walk(node: Node): void {
    if (node.type === type) {
      found.push(node);
    }

    if (isParent(node)) {
      for (const child of node.children) {
        walk(child);
      }
    }
  }

  walk(tree);
  return found;
}
