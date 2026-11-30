import { Link } from "react-router";
import { formatPrice, type Product } from "../types";

export default function ProductCard({ product }: { product: Product }) {
  return (
    <Link to={`/products/${product.id}`} className="card" data-testid="product-card">
      <img src={product.imageUrl} alt={product.name} />
      <h2>{product.name}</h2>
      <p className="price">{formatPrice(product.priceCents)}</p>
      <p className={product.stock > 0 ? "stock" : "stock out"}>
        {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
      </p>
    </Link>
  );
}
