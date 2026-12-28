// `id` is the value stored in the products table and chosen in the admin panel.
export const categories = [
  { id: 'Hair Care', label: 'Hair care', urdu: 'بال' },
  { id: 'Massage Oils', label: 'Massage oils', urdu: 'مالش' },
  { id: 'Herbal Powders', label: 'Herbal powders', urdu: 'سفوف' },
  { id: 'Teeth', label: 'Teeth', urdu: 'دانت' },
] as const;

export function categoryLabel(id: string) {
  return categories.find((c) => c.id === id)?.label ?? id;
}
