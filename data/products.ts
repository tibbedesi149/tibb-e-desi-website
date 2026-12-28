/** A choice such as "4 bottles" */
export interface Variant {
  id: string;
  name: string;
  price: number;
  originalPrice: number;
  /** How many it takes from the stock */
  units: number;
}

export interface Product {
  id: string;
  name: string;
  urduName: string;
  tagline: string;
  description: string;
  benefits: string[];
  ingredients: string[];
  howToUse: string;
  /** Safety advice for this product, shown under "Before you start" */
  care?: string;
  price: number;
  originalPrice: number;
  image: string;
  video?: string;
  category: string;
  /** The first one is what a product card shows and adds. */
  variants: Variant[];
  /** null when unlimited, or when the live stock is not known */
  stock: number | null;
}

// Shown only when the database cannot be reached, so list only products that are on sale.
export const products: Product[] = [
  {
    id: "hair-oil",
    name: "Hair Oil",
    urduName: "روغنِ گیسو",
    tagline: "For hair fall care",
    description:
      "A daily-care hair oil with onion (pyaz), in a pump bottle that puts the oil where you need it. Massage it into the scalp and roots with your fingertips.",
    benefits: [],
    ingredients: [],
    howToUse:
      "Comb your hair to remove knots. Apply the oil to the scalp along the parting, from front to back. Massage the roots gently with your fingertips.",
    care: "For external use only. Test on a small patch of skin first, and stop if it burns or itches. Keep it away from your eyes, and rinse with water if it gets in. Store in a cool, dark place, out of reach of children.",
    price: 499,
    originalPrice: 499,
    image: "/images/hair_oil.jpg",
    video: "/images/hair_oil.mp4",
    category: "Hair Care",
    variants: [
      { id: "1-bottle", name: "1 bottle", price: 499, originalPrice: 499, units: 1 },
      { id: "4-bottles", name: "4 bottles", price: 1996, originalPrice: 1996, units: 4 },
    ],
    stock: null,
  },
];
