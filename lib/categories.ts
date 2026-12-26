// `id` is the value stored in the products table and chosen in the admin panel.
export const categories = [
  { id: 'Liver & Gut', label: 'Liver & digestion', urdu: 'جگر' },
  { id: "Men's Health", label: "Men's vitality", urdu: 'مردانہ قوت' },
  { id: "Women's Health", label: "Women's health", urdu: 'ناری' },
  { id: 'Blood Sugar', label: 'Blood sugar', urdu: 'شوگر' },
  { id: 'Immunity & Detox', label: 'Immunity', urdu: 'قوتِ مدافعت' },
] as const;

export function categoryLabel(id: string) {
  return categories.find((c) => c.id === id)?.label ?? id;
}
