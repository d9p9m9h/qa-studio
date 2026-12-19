import { beforeEach, describe, expect, it, vi } from "vitest";

const { initializeMock, renderMock } = vi.hoisted(() => ({
  initializeMock: vi.fn(),
  renderMock: vi.fn<(id: string, text: string) => Promise<{ svg: string }>>(),
}));

vi.mock("mermaid", () => ({
  default: { initialize: initializeMock, render: renderMock },
}));

// Keep the real CSS/embedding helpers, stub only the network font fetch.
vi.mock("./diagram-fonts", async (importOriginal) => {
  const actual = await importOriginal<typeof import("./diagram-fonts")>();
  return {
    ...actual,
    ensureDiagramFonts: async () => [{ weight: 400, base64: "AAAA" }],
  };
});

async function loadEngine() {
  vi.resetModules();
  return import("./mermaid-engine");
}

beforeEach(() => {
  initializeMock.mockReset();
  renderMock.mockReset();
  document.body.innerHTML = "";
});

describe("renderMermaidSvg", () => {
  it("initializes Mermaid once, uses unique ids and embeds the fonts", async () => {
    renderMock.mockImplementation(async (id) => {
      // Mermaid leaves temporary nodes behind on failure paths.
      for (const prefix of ["d", "i"]) {
        const orphan = document.createElement("div");
        orphan.id = `${prefix}${id}`;
        document.body.appendChild(orphan);
      }
      return { svg: '<svg viewBox="0 0 10 10"><g></g></svg>' };
    });

    const { renderMermaidSvg } = await loadEngine();
    const first = await renderMermaidSvg("flowchart LR\n  A --> B");
    const second = await renderMermaidSvg("graph TD\n  A --> B");

    expect(initializeMock).toHaveBeenCalledTimes(1);
    const ids = renderMock.mock.calls.map(([id]) => id);
    expect(ids).toHaveLength(2);
    expect(new Set(ids).size).toBe(2);

    expect(first).toContain("<style>");
    expect(first).toContain("data:font/ttf;base64,AAAA");
    expect(second).toContain("data:font/ttf;base64,AAAA");
    expect(
      document.querySelector('[id*="qa-mermaid-diagram-"]'),
    ).toBeNull();
  });

  it("serializes renders so one block renders at a time", async () => {
    let resolveFirst: (value: { svg: string }) => void = () => undefined;
    renderMock.mockImplementationOnce(
      () =>
        new Promise<{ svg: string }>((resolve) => {
          resolveFirst = resolve;
        }),
    );
    renderMock.mockImplementation(async () => ({
      svg: '<svg viewBox="0 0 1 1"></svg>',
    }));

    const { renderMermaidSvg } = await loadEngine();
    const first = renderMermaidSvg("flowchart LR\n  A --> B");
    const second = renderMermaidSvg("flowchart LR\n  C --> D");

    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(renderMock).toHaveBeenCalledTimes(1);

    resolveFirst({ svg: '<svg viewBox="0 0 1 1"></svg>' });
    await first;
    await second;
    expect(renderMock).toHaveBeenCalledTimes(2);
  });

  it("rejects unsupported diagram types without calling Mermaid", async () => {
    const { renderMermaidSvg } = await loadEngine();
    await expect(
      renderMermaidSvg("sequenceDiagram\n  A->>B: hi"),
    ).rejects.toThrow(
      'Unsupported diagram type "sequenceDiagram". Only Mermaid flowchart/graph diagrams are rendered.',
    );
    expect(renderMock).not.toHaveBeenCalled();
    expect(initializeMock).not.toHaveBeenCalled();
  });

  it("rejects sources over the size limit", async () => {
    const { renderMermaidSvg, MAX_MERMAID_SOURCE_LENGTH } = await loadEngine();
    const source = `flowchart LR\n${"A --> B\n".repeat(
      Math.ceil(MAX_MERMAID_SOURCE_LENGTH / 8) + 1,
    )}`;
    await expect(renderMermaidSvg(source)).rejects.toThrow(
      "Diagram source is too large",
    );
    expect(renderMock).not.toHaveBeenCalled();
  });

  it("propagates render errors and keeps the queue usable", async () => {
    renderMock.mockRejectedValueOnce(new Error("Parse error on line 2"));
    renderMock.mockResolvedValue({ svg: '<svg viewBox="0 0 1 1"></svg>' });

    const { renderMermaidSvg } = await loadEngine();
    await expect(renderMermaidSvg("flowchart LR\n  A -->")).rejects.toThrow(
      "Parse error on line 2",
    );
    await expect(renderMermaidSvg("flowchart LR\n  A --> B")).resolves.toContain(
      "<svg",
    );
    expect(renderMock).toHaveBeenCalledTimes(2);
  });
});
