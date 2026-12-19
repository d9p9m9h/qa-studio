// Q-D (Depar approved): only Mermaid flowchart/graph diagrams are rendered.
// Every other diagram type is reported as unsupported instead of rendered.
const SUPPORTED_TYPES = new Set(["flowchart", "graph"]);

export const SUPPORTED_DIAGRAM_LABEL = "flowchart/graph";

const FRONTMATTER = /^---\r?\n[\s\S]*?\r?\n---[ \t]*\r?\n/;

/**
 * Removes a leading YAML frontmatter block and blank/comment lines so the
 * first real token is the diagram keyword. Mermaid accepts both, and the
 * keyword is what decides whether a block can be rendered.
 */
function stripLeadingNoise(source: string): string {
  const withoutBom = source.replace(/^\uFEFF/, "");
  const withoutFrontmatter = withoutBom.replace(FRONTMATTER, "");
  const lines = withoutFrontmatter.split(/\r?\n/);
  let index = 0;
  while (index < lines.length) {
    const line = lines[index].trim();
    if (line === "" || line.startsWith("%%")) {
      index += 1;
      continue;
    }
    break;
  }
  return lines.slice(index).join("\n");
}

/**
 * Returns the diagram keyword as written (e.g. `flowchart`, `sequenceDiagram`)
 * or `null` when the block has no content.
 */
export function getMermaidDiagramType(source: string): string | null {
  const body = stripLeadingNoise(source);
  const match = body.match(/^([A-Za-z][A-Za-z0-9-]*)/);
  return match ? match[1] : null;
}

export function isSupportedMermaidDiagram(source: string): boolean {
  const type = getMermaidDiagramType(source);
  return type !== null && SUPPORTED_TYPES.has(type.toLowerCase());
}

/**
 * User-facing message for a block that Mermaid could parse but that this app
 * intentionally does not render. The original source stays visible next to it.
 */
export function getUnsupportedDiagramMessage(source: string): string {
  const type = getMermaidDiagramType(source);
  if (type === null) {
    return `Unsupported diagram type. Only Mermaid ${SUPPORTED_DIAGRAM_LABEL} diagrams are rendered.`;
  }
  return `Unsupported diagram type "${type}". Only Mermaid ${SUPPORTED_DIAGRAM_LABEL} diagrams are rendered.`;
}
