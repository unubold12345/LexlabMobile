// Mirrors the LawTest catalog (`src/lib/catalog.ts` there). The mobile app studies the
// lawyer 2026 edition only; its plan ID is what the payment API expects.
export const EDITION = {
  id: "lawyer-2026",
  examTitle: "Хуульчийн мэргэжлийн шалгалт",
  title: "Хуульчийн шалгалт · 2026",
  year: 2026,
  freeCategories: ["1. Нийтийн эрх зүй"] as readonly string[],
} as const;

export const PLAN = {
  id: "lawyer-2026-full",
  title: "2026 · Бүтэн эрх",
  // Catalog default. Admins can change the price on the web; the API's answer wins.
  defaultPrice: 39900,
} as const;

export function formatPrice(amount: number): string {
  return `${amount.toLocaleString("en-US")}₮`;
}
