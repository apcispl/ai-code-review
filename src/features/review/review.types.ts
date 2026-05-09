export type Language = "javascript" | "typescript";

export type Severity = "low" | "medium" | "high";
export type Category = "bug" | "security" | "optimization";

export type ReviewIssue = {
  category: Category;
  severity: Severity;
  title: string;
  explanation: string;
  suggestion?: string;
};

export type ReviewRequest = {
  code: string;
  language: Language;
};

export type ReviewResponse = {
  summary: string;
  issues: ReviewIssue[];
  improvedCode: string;
};
