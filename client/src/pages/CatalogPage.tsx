import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { getCategories, getProducts } from "../api";
import ProductCard from "../components/ProductCard";
import type { Product } from "../types";

export default function CatalogPage() {
  // Filters live in the URL (e.g. /?q=mug&sort=price-asc), so results can be shared or bookmarked
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchText, setSearchText] = useState(searchParams.get("q") ?? "");

  useEffect(() => {
    getCategories().then(setCategories).catch(() => setCategories([]));
  }, []);

  // Wait until the shopper stops typing for 300ms before searching
  useEffect(() => {
    const timer = setTimeout(() => updateFilter("q", searchText), 300);
    return () => clearTimeout(timer);
  }, [searchText]);

  useEffect(() => {
    setLoading(true);
    setError(null);
    getProducts(searchParams)
      .then(setProducts)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [searchParams]);

  function updateFilter(key: string, value: string) {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value.trim()) next.set(key, value.trim());
        else next.delete(key);
        return next;
      },
      { replace: true },
    );
  }

  function clearFilters() {
    setSearchText("");
    setSearchParams({}, { replace: true });
  }

  return (
    <main>
      <h1>Shop all products</h1>

      <section className="filters" aria-label="Product filters">
        <input
          type="search"
          placeholder="Search products..."
          aria-label="Search products"
          data-testid="search-input"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />

        <select
          aria-label="Category"
          data-testid="category-select"
          value={searchParams.get("category") ?? ""}
          onChange={(e) => updateFilter("category", e.target.value)}
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <input
          type="number"
          min="0"
          placeholder="Min $"
          aria-label="Minimum price"
          data-testid="min-price"
          value={searchParams.get("minPrice") ?? ""}
          onChange={(e) => updateFilter("minPrice", e.target.value)}
        />
        <input
          type="number"
          min="0"
          placeholder="Max $"
          aria-label="Maximum price"
          data-testid="max-price"
          value={searchParams.get("maxPrice") ?? ""}
          onChange={(e) => updateFilter("maxPrice", e.target.value)}
        />

        <select
          aria-label="Sort by"
          data-testid="sort-select"
          value={searchParams.get("sort") ?? "newest"}
          onChange={(e) => updateFilter("sort", e.target.value)}
        >
          <option value="newest">Newest</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
          <option value="name">Name: A to Z</option>
        </select>

        <button type="button" onClick={clearFilters}>
          Clear
        </button>
      </section>

      {error && <p role="alert">{error}</p>}
      {loading && !error && <p>Loading products...</p>}

      {!loading && !error && products.length === 0 && (
        <p data-testid="no-results">No products match your filters.</p>
      )}

      {!loading && !error && products.length > 0 && (
        <>
          <p className="result-count" data-testid="result-count">
            {products.length} {products.length === 1 ? "product" : "products"}
          </p>
          <div className="grid">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </>
      )}
    </main>
  );
}
