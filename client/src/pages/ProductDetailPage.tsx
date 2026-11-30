import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { getProduct } from "../api";
import { useCart } from "../context/CartContext";
import { formatPrice, type Product } from "../types";

export default function ProductDetailPage() {
  const { id } = useParams();
  const { items, addItem } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!id) return;
    setProduct(null);
    setError(null);
    setQuantity(1);
    getProduct(id)
      .then(setProduct)
      .catch((err: Error) =>
        setError(err.message === "Not found" ? "Sorry, we couldn't find that product." : err.message),
      );
  }, [id]);

  // How many more can be added without going over the stock
  const inCart = items.find((item) => item.productId === product?.id)?.quantity ?? 0;
  const canAdd = product ? product.stock - inCart : 0;

  function handleAdd() {
    if (!product) return;
    addItem(product.id, quantity);
    setQuantity(1);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  return (
    <main>
      <Link to="/" className="back-link">
        ← Back to all products
      </Link>

      {error && <p role="alert">{error}</p>}
      {!product && !error && <p>Loading...</p>}

      {product && (
        <article className="detail" data-testid="product-detail">
          <img src={product.imageUrl} alt={product.name} />
          <div>
            <p className="category">{product.category}</p>
            <h1>{product.name}</h1>
            <p className="price">{formatPrice(product.priceCents)}</p>
            <p className={product.stock > 0 ? "stock" : "stock out"}>
              {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
            </p>

            {product.stock > 0 && canAdd > 0 && (
              <div className="add-row">
                <label>
                  Qty
                  <select
                    value={quantity}
                    data-testid="quantity-select"
                    onChange={(e) => setQuantity(Number(e.target.value))}
                  >
                    {Array.from({ length: Math.min(canAdd, 10) }, (_, i) => i + 1).map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </label>
                <button type="button" className="primary" onClick={handleAdd}>
                  Add to cart
                </button>
              </div>
            )}

            {product.stock === 0 && (
              <button type="button" className="primary" disabled>
                Sold out
              </button>
            )}
            {product.stock > 0 && canAdd <= 0 && (
              <p className="notice">You have all available stock in your cart.</p>
            )}
            {added && (
              <p className="added" role="status">
                Added to cart! <Link to="/cart">View cart</Link>
              </p>
            )}
            {inCart > 0 && !added && <p className="in-cart">{inCart} already in your cart</p>}
          </div>
        </article>
      )}
    </main>
  );
}
