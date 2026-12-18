export type IssueLevel = "error" | "warning";

export type IssueCategory = "structure" | "glossary" | "burmese" | "hygiene";

export type Issue = {
  code: string;
  level: IssueLevel;
  category: IssueCategory;
  message: string;
  line?: number;
};
