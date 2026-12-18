export type IssueLevel = "error" | "warning";

export type IssueCategory = "structure" | "glossary" | "burmese" | "hygiene";

export type Issue = {
  code: string;
  level: IssueLevel;
  category: IssueCategory;
  message: string;
  line?: number;
};

export type ValidateRequest = {
  source: string;
  translated: string;
};

export type ValidateResponse = {
  issues: Issue[];
};
