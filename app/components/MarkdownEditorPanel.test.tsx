import { act, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/dynamic", () => ({
  default: () =>
    function MockEditor({
      value,
      disabled,
      onChange,
    }: {
      value?: string;
      disabled?: boolean;
      onChange?: (value: string) => void;
    }) {
      return (
        <textarea
          data-testid="mock-editor"
          value={value ?? ""}
          disabled={disabled}
          onChange={(event) => onChange?.(event.target.value)}
        />
      );
    },
}));

import MarkdownEditorPanel from "./MarkdownEditorPanel";

const actEnvironment = globalThis as typeof globalThis & {
  IS_REACT_ACT_ENVIRONMENT?: boolean;
};

let container: HTMLDivElement;
let root: Root;

function Harness({
  initialSource = "",
  initialTranslated = "",
  onApply = () => {},
}: {
  initialSource?: string;
  initialTranslated?: string;
  onApply?: (target: "source" | "translated", value: string) => void;
}) {
  const [source, setSource] = useState(initialSource);
  const [translated, setTranslated] = useState(initialTranslated);

  return (
    <>
      <button
        type="button"
        onClick={() => setSource((value) => `${value}\noutside edit`)}
      >
        Outside source edit
      </button>
      <button
        type="button"
        onClick={() =>
          setTranslated((value) => `${value}\noutside edit`)
        }
      >
        Outside translated edit
      </button>
      <MarkdownEditorPanel
        source={source}
        translated={translated}
        isDisabled={false}
        onApply={(target, value) => {
          onApply(target, value);
          if (target === "source") {
            setSource(value);
          } else {
            setTranslated(value);
          }
        }}
      />
    </>
  );
}

async function flush(): Promise<void> {
  await act(async () => {
    await Promise.resolve();
  });
}

function getButton(label: string): HTMLButtonElement {
  const button = Array.from(container.querySelectorAll("button")).find(
    (candidate) => candidate.textContent?.trim() === label,
  );
  if (button === undefined) {
    throw new Error(`Button not found: ${label}`);
  }
  return button;
}

async function clickButton(label: string): Promise<void> {
  await act(async () => {
    getButton(label).click();
  });
  await flush();
}

async function openPanel(): Promise<void> {
  const toggle = container.querySelector<HTMLButtonElement>(
    'button[aria-controls="markdown-draft-panel"]',
  );
  if (toggle === null) throw new Error("Draft editor toggle not found");
  await act(async () => {
    toggle.click();
  });
  await flush();
}

function getEditor(): HTMLTextAreaElement | null {
  return container.querySelector<HTMLTextAreaElement>(
    '[data-testid="mock-editor"]',
  );
}

async function typeInEditor(value: string): Promise<void> {
  const editor = getEditor();
  if (editor === null) throw new Error("Editor not rendered");
  const setter = Object.getOwnPropertyDescriptor(
    HTMLTextAreaElement.prototype,
    "value",
  )?.set;
  if (setter === undefined) throw new Error("Textarea value setter not found");
  await act(async () => {
    setter.call(editor, value);
    editor.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await flush();
}

function panelText(): string {
  return (
    container.querySelector('[aria-label="Markdown Draft Editor"]')
      ?.textContent ?? ""
  );
}

beforeEach(() => {
  actEnvironment.IS_REACT_ACT_ENVIRONMENT = true;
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

describe("MarkdownEditorPanel", () => {
  it("unloads a clean draft back to the empty state", async () => {
    await act(async () => {
      root.render(<Harness initialSource="# Original" />);
    });
    await openPanel();
    await clickButton("Load Source");

    expect(getEditor()?.value).toBe("# Original");

    await clickButton("Unload");

    expect(getEditor()).toBeNull();
    expect(panelText()).toContain(
      "Load Source or Load Translated to start a draft.",
    );
    expect(getButton("Apply").disabled).toBe(true);
  });

  it("confirms before unloading a draft with unsaved edits", async () => {
    await act(async () => {
      root.render(<Harness initialSource="# Original" />);
    });
    await openPanel();
    await clickButton("Load Source");
    await typeInEditor("# Draft");

    await clickButton("Unload");

    expect(panelText()).toContain(
      "Unload this draft? Unsaved edits will be lost.",
    );
    expect(getEditor()?.value).toBe("# Draft");

    await clickButton("Cancel");
    expect(panelText()).not.toContain("Unload this draft?");
    expect(getEditor()?.value).toBe("# Draft");

    await clickButton("Unload");
    await clickButton("Discard & Unload");

    expect(getEditor()).toBeNull();
    expect(panelText()).not.toContain("Unload this draft?");
  });

  it("confirms reload over dirty edits and warns when the textarea changes outside", async () => {
    await act(async () => {
      root.render(<Harness initialSource="# Original" />);
    });
    await openPanel();
    await clickButton("Load Source");
    await typeInEditor("# Draft");

    await clickButton("Reload");
    expect(panelText()).toContain(
      "Reload from Source Markdown? Unsaved draft edits will be lost.",
    );
    await clickButton("Discard & Reload");

    expect(getEditor()?.value).toBe("# Original");
    expect(getButton("Reload").disabled).toBe(true);

    await clickButton("Outside source edit");

    expect(panelText()).toContain(
      "Source Markdown changed outside this draft.",
    );
    expect(getEditor()?.value).toBe("# Original");
    expect(getButton("Reload").disabled).toBe(false);

    await clickButton("Reload");

    expect(getEditor()?.value).toBe("# Original\noutside edit");
    expect(panelText()).not.toContain(
      "Source Markdown changed outside this draft.",
    );
    expect(getButton("Reload").disabled).toBe(true);
  });

  it("confirms before switching targets over a dirty draft", async () => {
    await act(async () => {
      root.render(
        <Harness initialSource="Source text" initialTranslated="Translated text" />,
      );
    });
    await openPanel();
    await clickButton("Load Source");
    await typeInEditor("Changed source draft");

    await clickButton("Load Translated");

    expect(panelText()).toContain(
      "Load Translated Markdown? Unsaved draft edits will be lost.",
    );
    expect(getEditor()?.value).toBe("Changed source draft");

    await clickButton("Discard & Load");

    expect(panelText()).toContain("Editing Translated Markdown");
    expect(getEditor()?.value).toBe("Translated text");
  });

  it("warns about stale drafts and clears the warning after applying", async () => {
    const onApply = vi.fn();
    await act(async () => {
      root.render(
        <Harness
          initialSource="Source text"
          initialTranslated="Old translation"
          onApply={onApply}
        />,
      );
    });
    await openPanel();
    await clickButton("Load Translated");
    await clickButton("Outside translated edit");

    expect(panelText()).toContain(
      "Translated Markdown changed outside this draft.",
    );

    await clickButton("Apply to Translated");

    expect(onApply).toHaveBeenCalledWith("translated", "Old translation");
    expect(getEditor()?.value).toBe("Old translation");
    expect(panelText()).not.toContain(
      "Translated Markdown changed outside this draft.",
    );
    expect(getButton("Reload").disabled).toBe(true);
  });
});
