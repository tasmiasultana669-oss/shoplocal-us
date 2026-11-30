export interface Product{
    id: number;
    name: string;
    category: string;
    priceCents: number;
    stock: number;
    imageUrl: string;
}

export const products: Product[] = [
  { id: 1, name: "Ceramic Coffee Mug", category: "Kitchen", priceCents: 1499, stock: 25, imageUrl: "https://placehold.co/300x300?text=Mug" },
  { id: 2, name: "Cotton Throw Blanket", category: "Home", priceCents: 3999, stock: 10, imageUrl: "https://placehold.co/300x300?text=Blanket" },
  { id: 3, name: "Scented Soy Candle", category: "Home", priceCents: 1899, stock: 0, imageUrl: "https://placehold.co/300x300?text=Candle" },
  { id: 4, name: "Bamboo Cutting Board", category: "Kitchen", priceCents: 2499, stock: 15, imageUrl: "https://placehold.co/300x300?text=Board" },

];

