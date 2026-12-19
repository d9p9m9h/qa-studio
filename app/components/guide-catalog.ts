// Shared guide metadata used by the status monitor, the guide tabs, and the
// validator workspace. The guide text itself lives in content/guides/*.md.

export type GuideId = "markdown" | "diagram";

export const GUIDE_TITLES: Record<GuideId, string> = {
  markdown: "Markdown Syntax Guide",
  diagram: "Diagram Syntax Guide",
};

export const GUIDE_TABS: { id: GuideId; label: string }[] = [
  { id: "markdown", label: "Markdown" },
  { id: "diagram", label: "Diagram" },
];
