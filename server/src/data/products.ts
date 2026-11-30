export interface Product {
  id: number;
  name: string;
  category: string;
  priceCents: number;
  stock: number;
  imageUrl: string;
}

// Product images live in client/public/images/products and are served by the live site
const IMAGES = "https://shoplocal-us.vercel.app/images/products";

export const products: Product[] = [
  {
    id: 1, name: "Ceramic Coffee Mug", category: "Kitchen", priceCents: 1499, stock: 25,
    imageUrl: `${IMAGES}/mug.svg`,
  },
  {
    id: 2, name: "Cotton Throw Blanket", category: "Home", priceCents: 3999, stock: 10,
    imageUrl: `${IMAGES}/blanket.svg`,
  },
  {
    id: 3, name: "Scented Soy Candle", category: "Home", priceCents: 1899, stock: 0,
    imageUrl: `${IMAGES}/candle.svg`,
  },
  {
    id: 4, name: "Bamboo Cutting Board", category: "Kitchen", priceCents: 2499, stock: 15,
    imageUrl: `${IMAGES}/board.svg`,
  },
];
