import { describe, expect, it } from "vitest";
import {
  getMermaidDiagramType,
  getUnsupportedDiagramMessage,
  isSupportedMermaidDiagram,
} from "./mermaidDiagramType";

describe("getMermaidDiagramType", () => {
  it("reads flowchart and graph keywords", () => {
    expect(getMermaidDiagramType("flowchart LR\n  A --> B")).toBe("flowchart");
    expect(getMermaidDiagramType("graph TD\n  A --> B")).toBe("graph");
  });

  it("skips frontmatter, comments, directives and blank lines", () => {
    const withFrontmatter = [
      "---",
      "title: QA",
      "---",
      "%% a comment",
      "",
      "flowchart TD",
      "  A --> B",
    ].join("\n");
    expect(getMermaidDiagramType(withFrontmatter)).toBe("flowchart");

    const withDirective = ["%%{init: {}}%%", "flowchart LR", "A --> B"].join(
      "\n",
    );
    expect(getMermaidDiagramType(withDirective)).toBe("flowchart");
  });

  it("returns null for empty or comment-only sources", () => {
    expect(getMermaidDiagramType("")).toBeNull();
    expect(getMermaidDiagramType("   \n\t\n")).toBeNull();
    expect(getMermaidDiagramType("%% only a comment")).toBeNull();
  });

  it("reads other diagram keywords", () => {
    expect(getMermaidDiagramType("sequenceDiagram\n  A->>B: hi")).toBe(
      "sequenceDiagram",
    );
    expect(getMermaidDiagramType("classDiagram\n  A <|-- B")).toBe(
      "classDiagram",
    );
  });
});

describe("isSupportedMermaidDiagram", () => {
  it("accepts only flowchart/graph (Q-D option A)", () => {
    expect(isSupportedMermaidDiagram("flowchart LR\nA --> B")).toBe(true);
    expect(isSupportedMermaidDiagram("graph TD\nA --> B")).toBe(true);
    expect(isSupportedMermaidDiagram("---\ntitle: x\n---\nflowchart TD")).toBe(
      true,
    );
  });

  it("rejects every other diagram type", () => {
    const unsupported = [
      "sequenceDiagram\n  A->>B: hi",
      "classDiagram\n  A <|-- B",
      "stateDiagram-v2\n  [*] --> A",
      "erDiagram\n  A ||--o{ B : has",
      "gantt\n  title Plan",
      "pie\n  \"A\" : 1",
      "xychart-beta\n  bar [1, 2]",
      "mindmap\n  root",
    ];
    for (const source of unsupported) {
      expect(isSupportedMermaidDiagram(source)).toBe(false);
    }
  });

  it("rejects empty sources", () => {
    expect(isSupportedMermaidDiagram("")).toBe(false);
  });
});

describe("getUnsupportedDiagramMessage", () => {
  it("names the diagram type that was rejected", () => {
    expect(getUnsupportedDiagramMessage("sequenceDiagram\nA->>B: hi")).toBe(
      'Unsupported diagram type "sequenceDiagram". Only Mermaid flowchart/graph diagrams are rendered.',
    );
  });

  it("uses a generic message when no keyword is present", () => {
    expect(getUnsupportedDiagramMessage("   ")).toBe(
      "Unsupported diagram type. Only Mermaid flowchart/graph diagrams are rendered.",
    );
  });
});
