import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { renderD2SvgMock } = vi.hoisted(() => ({
  renderD2SvgMock: vi.fn<(source: string) => Promise<string>>(),
}));

vi.mock("@/lib/diagrams/d2-engine", () => ({
  renderD2Svg: renderD2SvgMock,
}));

import D2DiagramBlock from "./D2DiagramBlock";

const VALID_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 60"><style>.d2-svg{fill:#fff}</style><g><rect width="120" height="60"></rect><text>Label</text></g></svg>';

const actEnvironment = globalThis as typeof globalThis & {
  IS_REACT_ACT_ENVIRONMENT?: boolean;
};

let container: HTMLDivElement;
let root: Root;
let createObjectURL: ReturnType<typeof vi.fn>;
let revokeObjectURL: ReturnType<typeof vi.fn>;
let urlCounter: number;

async function flush(): Promise<void> {
  for (let i = 0; i < 6; i += 1) {
    await act(async () => {
      await Promise.resolve();
    });
  }
}

beforeEach(() => {
  actEnvironment.IS_REACT_ACT_ENVIRONMENT = true;
  renderD2SvgMock.mockReset();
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

describe("D2DiagramBlock", () => {
  it("renders a sanitized SVG Blob URL and revokes it on unmount", async () => {
    renderD2SvgMock.mockResolvedValue(VALID_SVG);

    await act(async () => {
      root.render(
        <D2DiagramBlock
          source="a -> b"
          title="12. Icons နှင့် Images"
        />,
      );
    });
    await flush();

    expect(renderD2SvgMock).toHaveBeenCalledWith("a -> b");
    expect(createObjectURL).toHaveBeenCalledTimes(1);
    const blob = createObjectURL.mock.calls[0][0] as Blob;
    expect(blob.type).toBe("image/svg+xml");
    expect(await blob.text()).toContain("<svg");

    const img = container.querySelector("img");
    expect(img?.getAttribute("src")).toBe("blob:test-1");
    expect(img?.getAttribute("alt")).toBe(
      "D2 diagram: 12. Icons နှင့် Images",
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
    renderD2SvgMock.mockImplementation(
      () =>
        new Promise<string>((resolve) => {
          resolveRender = resolve;
        }),
    );

    await act(async () => {
      root.render(<D2DiagramBlock source="a -> b" />);
    });
    await flush();
    expect(container.querySelector('[data-d2-state="loading"]')).not.toBeNull();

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

  it("shows the error message together with the source code", async () => {
    const source = "a ->\n";
    renderD2SvgMock.mockRejectedValue(new Error("line 1: unexpected end"));

    await act(async () => {
      root.render(<D2DiagramBlock source={source} />);
    });
    await flush();

    const alert = container.querySelector('[role="alert"]');
    expect(alert?.textContent).toContain("line 1: unexpected end");
    expect(container.querySelector("pre code")?.textContent).toBe(source);
    expect(container.querySelector("img")).toBeNull();
    expect(createObjectURL).not.toHaveBeenCalled();
  });

  it("shows the empty state with the source when the block has no content", async () => {
    await act(async () => {
      root.render(<D2DiagramBlock source={"  \n"} />);
    });
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 10));
    });
    await flush();

    expect(renderD2SvgMock).not.toHaveBeenCalled();
    expect(container.querySelector('[data-d2-state="empty"]')).not.toBeNull();
    expect(container.querySelector("pre code")?.textContent).toBe("  \n");
  });
});
