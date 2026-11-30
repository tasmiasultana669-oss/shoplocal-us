import { useEffect, useState } from "react";

interface Product {
  id: number;
  name: string;
  category: string;
  priceCents: number;
  stock: number;
  imageUrl: string;
}

const formatPrice = (cents: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("http://localhost:4000/api/products")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load products");
        return res.json();
      })
      .then(setProducts)
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <p role="alert">{error}</p>;

  return (
    <main style={{ padding: 24, fontFamily: "sans-serif" }}>
      <h1>ShopLocal US</h1>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
          gap: 16,
        }}
      >
        {products.map((p) => (
          <article
            key={p.id}
            data-testid="product-card"
            style={{ border: "1px solid #ddd", borderRadius: 8, padding: 12 }}
          >
            <img src={p.imageUrl} alt={p.name} style={{ width: "100%" }} />
            <h2 style={{ fontSize: 18 }}>{p.name}</h2>
            <p>{formatPrice(p.priceCents)}</p>
            <p>{p.stock > 0 ? `${p.stock} in stock` : "Out of stock"}</p>
          </article>
        ))}
      </div>
    </main>
  );
}
