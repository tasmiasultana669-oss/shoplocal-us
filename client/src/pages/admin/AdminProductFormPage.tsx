import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { createProduct, getAdminProduct, updateProduct } from "../../api";
import AdminNav from "../../components/AdminNav";
import type { ProductForm } from "../../types";

const EMPTY: ProductForm = { name: "", category: "", price: "", stock: "", imageUrl: "" };

// Used for both "Add product" (/admin/products/new) and "Edit" (/admin/products/3/edit)
export default function AdminProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState<ProductForm>(EMPTY);
  const [loading, setLoading] = useState(isEdit);
  const [errors, setErrors] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    getAdminProduct(id)
      .then((product) =>
        setForm({
          name: product.name,
          category: product.category,
          price: (product.priceCents / 100).toFixed(2),
          stock: String(product.stock),
          imageUrl: product.imageUrl,
        }),
      )
      .catch((err: Error) => setErrors([err.message]))
      .finally(() => setLoading(false));
  }, [id]);

  function update(field: keyof ProductForm, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrors([]);
    setSaving(true);
    try {
      if (id) await updateProduct(Number(id), form);
      else await createProduct(form);
      navigate("/admin/products");
    } catch (err) {
      setErrors([(err as Error).message]);
      setSaving(false);
    }
  }

  return (
    <main>
      <h1>Admin</h1>
      <AdminNav />
      <div className="admin-form-layout">
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <h2>{isEdit ? "Edit product" : "Add product"}</h2>
          {loading && <p>Loading...</p>}
          {errors.length > 0 && (
            <p role="alert" className="form-error" data-testid="form-error">
              {errors[0]}
            </p>
          )}
          <label>
            Name
            <input data-testid="product-name" value={form.name} onChange={(e) => update("name", e.target.value)} />
          </label>
          <label>
            Category
            <input
              data-testid="product-category"
              value={form.category}
              onChange={(e) => update("category", e.target.value)}
              placeholder="e.g. Kitchen"
            />
          </label>
          <div className="address-row two">
            <label>
              Price ($)
              <input
                inputMode="decimal"
                data-testid="product-price"
                value={form.price}
                onChange={(e) => update("price", e.target.value)}
                placeholder="14.99"
              />
            </label>
            <label>
              Stock
              <input
                inputMode="numeric"
                data-testid="product-stock"
                value={form.stock}
                onChange={(e) => update("stock", e.target.value)}
                placeholder="25"
              />
            </label>
          </div>
          <label>
            Image URL
            <input
              type="url"
              data-testid="product-image"
              value={form.imageUrl}
              onChange={(e) => update("imageUrl", e.target.value)}
              placeholder="https://..."
            />
            <small>Paste a link to a product photo (must start with https://).</small>
          </label>
          <div className="form-actions">
            <button type="submit" className="primary" disabled={saving || loading} data-testid="save-product">
              {saving ? "Saving..." : isEdit ? "Save changes" : "Add product"}
            </button>
            <Link to="/admin/products">Cancel</Link>
          </div>
        </form>

        <aside className="card preview" aria-label="Preview">
          <p className="category">Preview</p>
          {form.imageUrl.startsWith("http") && <img src={form.imageUrl} alt="" />}
          <h2>{form.name || "Product name"}</h2>
          <p className="price">{form.price ? `$${form.price}` : "$0.00"}</p>
        </aside>
      </div>
    </main>
  );
}
