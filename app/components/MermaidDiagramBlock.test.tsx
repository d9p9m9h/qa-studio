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
  it("renders a sanitized SVG Blob URL and revokes it on unmount", async () => {
    renderMermaidSvgMock.mockResolvedValue(VALID_SVG);

    await act(async () => {
      root.render(
        <MermaidDiagramBlock
          source={"flowchart LR\n  A --> B"}
          title="19. Mermaid Flowcharts"
        />,
      );
    });
    await flush();

    expect(renderMermaidSvgMock).toHaveBeenCalledWith("flowchart LR\n  A --> B");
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
    expect(revokeObjectURL).not.toHaveBeenCalled();

    await act(async () => {
      root.unmount();
    });
    expect(revokeObjectURL).toHaveBeenCalledTimes(1);
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:test-1");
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
      root.render(<MermaidDiagramBlock source={"flowchart LR\n  A --> B"} />);
    });
    await flush();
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

  it("rejects unsupported diagram types before loading the renderer", async () => {
    const source = "sequenceDiagram\n  A->>B: hi\n";

    await act(async () => {
      root.render(<MermaidDiagramBlock source={source} />);
    });
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 10));
    });
    await flush();

    const alert = container.querySelector('[role="alert"]');
    expect(alert?.textContent).toBe(
      'Mermaid render error: Unsupported diagram type "sequenceDiagram". Only Mermaid flowchart/graph diagrams are rendered.',
    );
    expect(container.querySelector("pre code")?.textContent).toBe(source);
    expect(renderMermaidSvgMock).not.toHaveBeenCalled();
    expect(createObjectURL).not.toHaveBeenCalled();
  });

  it("shows the error message together with the source code", async () => {
    const source = "flowchart LR\n  A -->";
    renderMermaidSvgMock.mockRejectedValue(new Error("Parse error on line 2"));

    await act(async () => {
      root.render(<MermaidDiagramBlock source={source} />);
    });
    await flush();

    const alert = container.querySelector('[role="alert"]');
    expect(alert?.textContent).toContain("Parse error on line 2");
    expect(container.querySelector("pre code")?.textContent).toBe(source);
    expect(container.querySelector("img")).toBeNull();
    expect(createObjectURL).not.toHaveBeenCalled();
  });

  it("shows the empty state with the source when the block has no content", async () => {
    await act(async () => {
      root.render(<MermaidDiagramBlock source={"  \n"} />);
    });
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 10));
    });
    await flush();

    expect(renderMermaidSvgMock).not.toHaveBeenCalled();
    expect(
      container.querySelector('[data-mermaid-state="empty"]'),
    ).not.toBeNull();
    expect(container.querySelector("pre code")?.textContent).toBe("  \n");
  });
});
