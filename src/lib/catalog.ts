// Mirrors the LawTest catalog (`src/lib/catalog.ts` there): the exam editions on sale and
// their plans. The app studies the lawyer 2026 edition, the only one with a question bank;
// its plan ID is what the payment API expects.
export type ExamEdition = {
  id: string;
  examTitle: string;
  title: string;
  year: number;
  description: string;
  freeCategories: readonly string[];
  planId: string;
};

export const EDITIONS: readonly ExamEdition[] = [
  {
    id: "lawyer-2026",
    examTitle: "Хуульчийн мэргэжлийн шалгалт",
    title: "Хуульчийн шалгалт · 2026",
    year: 2026,
    description: "2026 оны асуултын сан, сэдэвчилсэн сорилго, жишиг шалгалт болон ахицын түүх.",
    freeCategories: ["1. Нийтийн эрх зүй"],
    planId: "lawyer-2026-full",
  },
];

export const EDITION = EDITIONS[0];

export function getEdition(id: string | null | undefined): ExamEdition | undefined {
  return EDITIONS.find((edition) => edition.id === id);
}

export const PLAN = {
  id: "lawyer-2026-full",
  title: "2026 · Бүтэн эрх",
  // Catalog default. Admins can change the price on the web; the API's answer wins.
  defaultPrice: 39900,
} as const;

export function formatPrice(amount: number): string {
  return `${amount.toLocaleString("en-US")}₮`;
}
