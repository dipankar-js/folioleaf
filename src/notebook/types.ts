export const colors = {
  Concept: ["#fff1bf", "#c39b40"],
  Example: ["#dfeaf5", "#6f91b7"],
  Code: ["#e0eddf", "#749b77"],
  Reminder: ["#f6e1da", "#c9887a"],
} as const;
export type Category = keyof typeof colors;
export const categories = Object.keys(colors) as Category[];
export interface Note {
  id: string;
  ch: string;
  title: string;
  type: Category;
  topic: string;
  body: string;
  diagram?: string;
  question?: string;
  code?: string;
  image?: string;
  star?: boolean;
}
export interface Notebook {
  chapters: string[];
  notes: Note[];
}
export type View = "chapter" | "all" | "saved";
