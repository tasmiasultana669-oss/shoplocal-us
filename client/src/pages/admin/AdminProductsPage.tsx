import { useEffect, useState } from "react";
import { Link } from "react-router";
import { getAdminProducts, setProductActive } from "../../api";
import AdminNav from "../../components/AdminNav";
import { formatPrice, type AdminProduct } from "../../types";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<AdminProduct[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getAdminProducts()
      .then(setProducts)
      .catch((err: Error) => setError(err.message));
  }, []);

  async function toggleActive(product: AdminProduct) {
    setError(null);
    try {
      const updated = await setProductActive(product.id, !product.isActive);
      setProducts((prev) => prev?.map((p) => (p.id === updated.id ? updated : p)) ?? null);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <main>
      <h1>Admin</h1>
      <AdminNav />
      <div className="admin-toolbar">
        <h2>Products</h2>
        <Link to="/admin/products/new" className="button-link" data-testid="add-product">
          + Add product
        </Link>
      </div>
      {error && <p role="alert">{error}</p>}
      {products && (
        <div className="table-wrap">
          <table className="admin-table" data-testid="admin-products">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id} className={product.isActive ? "" : "archived"}>
                  <td>
                    <img src={product.imageUrl} alt="" className="thumb" />
                    {product.name}
                  </td>
                  <td>{product.category}</td>
                  <td>{formatPrice(product.priceCents)}</td>
                  <td className={product.stock <= 5 ? "stock out" : ""}>{product.stock}</td>
                  <td>
                    <span className={product.isActive ? "badge paid" : "badge"}>
                      {product.isActive ? "Live" : "Archived"}
                    </span>
                  </td>
                  <td className="actions">
                    <Link to={`/admin/products/${product.id}/edit`}>Edit</Link>
                    <button type="button" className="link-button" onClick={() => toggleActive(product)}>
                      {product.isActive ? "Archive" : "Restore"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="in-cart">
        Archived products are hidden from the store but kept, because past orders refer to them.
      </p>
    </main>
  );
}
