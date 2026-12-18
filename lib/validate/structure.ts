import type { Code, Heading, Image, Link, Node, Root } from "mdast";
import type { Issue } from "./types";
import { collectNodes, isParent, parseMarkdown } from "./markdown";

export function checkStructure(source: string, translated: string): Issue[] {
  const sourceTree = parseMarkdown(source);
  const translatedTree = parseMarkdown(translated);

  return [
    ...checkHeadings(sourceTree, translatedTree),
    ...checkCodeBlocks(sourceTree, translatedTree),
    ...checkUrls(sourceTree, translatedTree),
  ];
}

function isHeading(node: Node): node is Heading {
  return node.type === "heading";
}

function isCode(node: Node): node is Code {
  return node.type === "code";
}

// Format a count with a singular or plural noun, for example "1 heading".
function countLabel(count: number, noun: string): string {
  return `${count} ${noun}${count === 1 ? "" : "s"}`;
}

// Rule: both documents must have the same number of headings, and the heading
// at each index must have the same depth (number of # characters).
function checkHeadings(sourceTree: Root, translatedTree: Root): Issue[] {
  const issues: Issue[] = [];
  const sourceHeadings = collectNodes(sourceTree, "heading").filter(isHeading);
  const translatedHeadings = collectNodes(translatedTree, "heading").filter(
    isHeading,
  );

  if (sourceHeadings.length !== translatedHeadings.length) {
    issues.push({
      code: "STRUCT_HEADING_COUNT",
      level: "error",
      category: "structure",
      message: `Expected ${countLabel(sourceHeadings.length, "heading")}, found ${countLabel(translatedHeadings.length, "heading")}.`,
    });
  }

  const shared = Math.min(sourceHeadings.length, translatedHeadings.length);
  for (let i = 0; i < shared; i++) {
    const sourceHeading = sourceHeadings[i];
    const translatedHeading = translatedHeadings[i];

    if (sourceHeading.depth !== translatedHeading.depth) {
      issues.push({
        code: "STRUCT_HEADING_LEVEL",
        level: "error",
        category: "structure",
        message: `Heading ${i + 1} should be level ${sourceHeading.depth}, found level ${translatedHeading.depth}.`,
        line: translatedHeading.position?.start.line,
      });
    }
  }

  return issues;
}

// Rule: both documents must have the same number of code blocks, and the code
// block at each index must use the same language and have the same content.
function checkCodeBlocks(sourceTree: Root, translatedTree: Root): Issue[] {
  const issues: Issue[] = [];
  const sourceBlocks = collectNodes(sourceTree, "code").filter(isCode);
  const translatedBlocks = collectNodes(translatedTree, "code").filter(isCode);

  if (sourceBlocks.length !== translatedBlocks.length) {
    issues.push({
      code: "STRUCT_CODE_COUNT",
      level: "error",
      category: "structure",
      message: `Expected ${countLabel(sourceBlocks.length, "code block")}, found ${countLabel(translatedBlocks.length, "code block")}.`,
    });
  }

  const shared = Math.min(sourceBlocks.length, translatedBlocks.length);
  for (let i = 0; i < shared; i++) {
    const sourceBlock = sourceBlocks[i];
    const translatedBlock = translatedBlocks[i];
    const sourceLang = sourceBlock.lang ?? "none";
    const translatedLang = translatedBlock.lang ?? "none";

    if (sourceLang !== translatedLang) {
      issues.push({
        code: "STRUCT_CODE_LANG",
        level: "error",
        category: "structure",
        message: `Code block ${i + 1} should use language "${sourceLang}", found "${translatedLang}".`,
        line: translatedBlock.position?.start.line,
      });
    }

    if (sourceBlock.value !== translatedBlock.value) {
      issues.push({
        code: "STRUCT_CODE_CONTENT",
        level: "error",
        category: "structure",
        message: `Code block ${i + 1} content differs from the source.`,
        line: translatedBlock.position?.start.line,
      });
    }
  }

  return issues;
}

function isUrlNode(node: Node): node is Link | Image {
  return node.type === "link" || node.type === "image";
}

// Collect link and image nodes in document order so URL indexes match.
function collectUrls(tree: Root): Array<Link | Image> {
  const found: Array<Link | Image> = [];

  function walk(node: Node): void {
    if (isUrlNode(node)) {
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

// Rule: both documents must contain the same number of URLs (from links and
// images, in document order), and the URL at each index must be identical.
function checkUrls(sourceTree: Root, translatedTree: Root): Issue[] {
  const issues: Issue[] = [];
  const sourceUrls = collectUrls(sourceTree);
  const translatedUrls = collectUrls(translatedTree);

  if (sourceUrls.length !== translatedUrls.length) {
    issues.push({
      code: "STRUCT_URL_COUNT",
      level: "error",
      category: "structure",
      message: `Expected ${countLabel(sourceUrls.length, "URL")}, found ${countLabel(translatedUrls.length, "URL")}.`,
    });
  }

  const shared = Math.min(sourceUrls.length, translatedUrls.length);
  for (let i = 0; i < shared; i++) {
    const sourceUrl = sourceUrls[i];
    const translatedUrl = translatedUrls[i];

    if (sourceUrl.url !== translatedUrl.url) {
      issues.push({
        code: "STRUCT_URL_MISMATCH",
        level: "error",
        category: "structure",
        message: `URL ${i + 1} should be "${sourceUrl.url}", found "${translatedUrl.url}".`,
        line: translatedUrl.position?.start.line,
      });
    }
  }

  return issues;
}
