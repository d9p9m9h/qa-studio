import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { renderMermaidSvgMock } = vi.hoisted(() => ({
  renderMermaidSvgMock: vi.fn<(source: string) => Promise<string>>(),
}));

vi.mock("@/lib/diagrams/mermaid-engine", () => ({
  renderMermaidSvg: renderMermaidSvgMock,
}));

import MermaidDiagramBlock from "./MermaidDiagramBlock";

const VALID_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 60"><style>.mermaid{fill:#fff}</style><g><rect width="120" height="60"></rect><text>Label</text></g></svg>';

const actEnvironment = globalThis as typeof globalThis & {
  IS_REACT_ACT_ENVIRONMENT?: boolean;
};

let container: HTMLDivElement;
let root: Root;
let createObjectURL: ReturnType<typeof vi.fn>;
let revokeObjectURL: ReturnType<typeof vi.fn>;
let urlCounter: number;

async function flush(): Promise<void> {
  for (let i = 0; i < 8; i += 1) {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
  }
}

function getButton(label: string, scope: ParentNode = container): HTMLButtonElement {
  const button = Array.from(scope.querySelectorAll("button")).find(
    (candidate) => candidate.textContent?.trim() === label,
  );
  if (button === undefined) {
    throw new Error(`Button not found: ${label}`);
  }
  return button;
}

async function clickButton(label: string, scope: ParentNode = container): Promise<void> {
  await act(async () => {
    getButton(label, scope).click();
  });
  await flush();
}

beforeEach(() => {
  actEnvironment.IS_REACT_ACT_ENVIRONMENT = true;
  renderMermaidSvgMock.mockReset();
  urlCounter = 0;
  createObjectURL = vi.fn(() => {
    urlCounter += 1;
    return `blob:test-${urlCounter}`;
  });
  revokeObjectURL = vi.fn();
  URL.createObjectURL = createObjectURL as unknown as typeof URL.createObjectURL;
  URL.revokeObjectURL = revokeObjectURL as unknown as typeof URL.revokeObjectURL;
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => {
    root.unmount();
  });
  container.remove();
  vi.restoreAllMocks();
});

describe("MermaidDiagramBlock", () => {
  const flowchartSource = "flowchart LR\n  A --> B";

  it("shows only the source by default and does not call the engine", async () => {
    await act(async () => {
      root.render(<MermaidDiagramBlock source={flowchartSource} />);
    });

    expect(renderMermaidSvgMock).not.toHaveBeenCalled();
    expect(createObjectURL).not.toHaveBeenCalled();
    expect(
      container.querySelector('[data-mermaid-state="source"]'),
    ).not.toBeNull();
    expect(container.querySelector("pre code")?.textContent).toBe(
      flowchartSource,
    );
    expect(container.textContent).toContain("Mermaid");
    expect(getButton("Render diagram")).toBeTruthy();
    expect(container.querySelector("img")).toBeNull();
    expect(
      container.querySelector('[data-mermaid-state="loading"]'),
    ).toBeNull();
  });

  it("renders a sanitized SVG Blob URL only after Render diagram and revokes it on unmount", async () => {
    renderMermaidSvgMock.mockResolvedValue(VALID_SVG);

    await act(async () => {
      root.render(
        <MermaidDiagramBlock
          source={flowchartSource}
          title="19. Mermaid Flowcharts"
        />,
      );
    });
    expect(renderMermaidSvgMock).not.toHaveBeenCalled();

    await clickButton("Render diagram");

    expect(renderMermaidSvgMock).toHaveBeenCalledWith(flowchartSource);
    expect(createObjectURL).toHaveBeenCalledTimes(1);
    const blob = createObjectURL.mock.calls[0][0] as Blob;
    expect(blob.type).toBe("image/svg+xml");
    expect(await blob.text()).toContain("<svg");

    const img = container.querySelector("img");
    expect(img?.getAttribute("src")).toBe("blob:test-1");
    expect(img?.getAttribute("alt")).toBe(
      "Mermaid diagram: 19. Mermaid Flowcharts",
    );
    expect(img?.getAttribute("width")).toBe("120");
    expect(img?.getAttribute("height")).toBe("60");
    expect(container.querySelector("pre")).toBeNull();
    expect(
      container.querySelector('[data-mermaid-state="success"]'),
    ).not.toBeNull();
    expect(getButton("Show source")).toBeTruthy();
    expect(revokeObjectURL).not.toHaveBeenCalled();

    await act(async () => {
      root.unmount();
    });
    expect(revokeObjectURL).toHaveBeenCalledTimes(1);
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:test-1");
  });

  it("closes with Show source, revokes the Blob URL, and renders again from scratch", async () => {
    renderMermaidSvgMock.mockResolvedValue(VALID_SVG);

    await act(async () => {
      root.render(<MermaidDiagramBlock source={flowchartSource} />);
    });
    await clickButton("Render diagram");
    expect(container.querySelector("img")?.getAttribute("src")).toBe(
      "blob:test-1",
    );
    expect(renderMermaidSvgMock).toHaveBeenCalledTimes(1);

    await clickButton("Show source");

    expect(
      container.querySelector('[data-mermaid-state="source"]'),
    ).not.toBeNull();
    expect(container.querySelector("pre code")?.textContent).toBe(
      flowchartSource,
    );
    expect(container.querySelector("img")).toBeNull();
    expect(revokeObjectURL).toHaveBeenCalledTimes(1);
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:test-1");
    expect(getButton("Render diagram")).toBeTruthy();
    expect(renderMermaidSvgMock).toHaveBeenCalledTimes(1);

    await clickButton("Render diagram");

    expect(renderMermaidSvgMock).toHaveBeenCalledTimes(2);
    expect(createObjectURL).toHaveBeenCalledTimes(2);
    expect(container.querySelector("img")?.getAttribute("src")).toBe(
      "blob:test-2",
    );
    expect(container.querySelector("pre")).toBeNull();
  });

  it("does not call the engine for another block in the same tree", async () => {
    renderMermaidSvgMock.mockResolvedValue(VALID_SVG);

    await act(async () => {
      root.render(
        <div>
          <MermaidDiagramBlock source={"flowchart LR\n  A --> B"} />
          <MermaidDiagramBlock source={"flowchart LR\n  C --> D"} />
        </div>,
      );
    });

    const initialBlocks = container.querySelectorAll("[data-mermaid-block]");
    expect(initialBlocks).toHaveLength(2);
    await clickButton("Render diagram", initialBlocks[0]);

    expect(renderMermaidSvgMock).toHaveBeenCalledTimes(1);
    expect(renderMermaidSvgMock).toHaveBeenCalledWith("flowchart LR\n  A --> B");

    const blocks = container.querySelectorAll("[data-mermaid-block]");
    expect(blocks[0].getAttribute("data-mermaid-state")).toBe("success");
    expect(blocks[0].querySelector("img")?.getAttribute("src")).toBe(
      "blob:test-1",
    );
    expect(blocks[1].getAttribute("data-mermaid-state")).toBe("source");
    expect(blocks[1].querySelector("pre code")?.textContent).toBe(
      "flowchart LR\n  C --> D",
    );
    expect(blocks[1].querySelector("img")).toBeNull();
    expect(renderMermaidSvgMock).not.toHaveBeenCalledWith(
      "flowchart LR\n  C --> D",
    );
  });

  it("shows the error message together with the source and Show source", async () => {
    const source = "flowchart LR\n  A -->";
    renderMermaidSvgMock.mockRejectedValue(new Error("Parse error on line 2"));

    await act(async () => {
      root.render(<MermaidDiagramBlock source={source} />);
    });
    await clickButton("Render diagram");

    expect(
      container.querySelector('[data-mermaid-state="error"]'),
    ).not.toBeNull();
    const alert = container.querySelector('[role="alert"]');
    expect(alert?.textContent).toContain("Parse error on line 2");
    expect(container.querySelector("pre code")?.textContent).toBe(source);
    expect(container.querySelector("img")).toBeNull();
    expect(createObjectURL).not.toHaveBeenCalled();
    expect(getButton("Show source")).toBeTruthy();
  });

  it("shows the loading state with Show source and discards the result after closing", async () => {
    let resolveRender: (svg: string) => void = () => undefined;
    renderMermaidSvgMock.mockImplementation(
      () =>
        new Promise<string>((resolve) => {
          resolveRender = resolve;
        }),
    );

    await act(async () => {
      root.render(<MermaidDiagramBlock source={flowchartSource} />);
    });
    await clickButton("Render diagram");

    expect(
      container.querySelector('[data-mermaid-state="loading"]'),
    ).not.toBeNull();
    expect(getButton("Show source")).toBeTruthy();
    expect(renderMermaidSvgMock).toHaveBeenCalledTimes(1);

    await clickButton("Show source");
    expect(
      container.querySelector('[data-mermaid-state="source"]'),
    ).not.toBeNull();

    await act(async () => {
      resolveRender(VALID_SVG);
      await Promise.resolve();
    });
    await flush();

    expect(createObjectURL).not.toHaveBeenCalled();
    expect(container.querySelector("img")).toBeNull();
    expect(
      container.querySelector('[data-mermaid-state="source"]'),
    ).not.toBeNull();
  });

  it("does not create a Blob URL when unmounted before rendering finishes", async () => {
    let resolveRender: (svg: string) => void = () => undefined;
    renderMermaidSvgMock.mockImplementation(
      () =>
        new Promise<string>((resolve) => {
          resolveRender = resolve;
        }),
    );

    await act(async () => {
      root.render(<MermaidDiagramBlock source={flowchartSource} />);
    });
    await clickButton("Render diagram");
    expect(
      container.querySelector('[data-mermaid-state="loading"]'),
    ).not.toBeNull();

    await act(async () => {
      root.unmount();
    });
    await act(async () => {
      resolveRender(VALID_SVG);
      await Promise.resolve();
    });
    await flush();

    expect(createObjectURL).not.toHaveBeenCalled();
  });

  it("rejects unsupported diagram types after Render diagram without loading the renderer", async () => {
    const source = "sequenceDiagram\n  A->>B: hi\n";

    await act(async () => {
      root.render(<MermaidDiagramBlock source={source} />);
    });
    expect(
      container.querySelector('[data-mermaid-state="source"]'),
    ).not.toBeNull();

    await clickButton("Render diagram");

    const alert = container.querySelector('[role="alert"]');
    expect(alert?.textContent).toBe(
      'Mermaid render error: Unsupported diagram type "sequenceDiagram". Only Mermaid flowchart/graph diagrams are rendered.',
    );
    expect(container.querySelector("pre code")?.textContent).toBe(source);
    expect(getButton("Show source")).toBeTruthy();
    expect(renderMermaidSvgMock).not.toHaveBeenCalled();
    expect(createObjectURL).not.toHaveBeenCalled();
  });

  it("shows the empty state with the source after Render diagram", async () => {
    await act(async () => {
      root.render(<MermaidDiagramBlock source={"  \n"} />);
    });
    expect(
      container.querySelector('[data-mermaid-state="source"]'),
    ).not.toBeNull();

    await clickButton("Render diagram");

    expect(renderMermaidSvgMock).not.toHaveBeenCalled();
    expect(
      container.querySelector('[data-mermaid-state="empty"]'),
    ).not.toBeNull();
    expect(container.querySelector('[role="alert"]')?.textContent).toBe(
      "This Mermaid block is empty.",
    );
    expect(container.querySelector("pre code")?.textContent).toBe("  \n");
    expect(getButton("Show source")).toBeTruthy();
  });
});
