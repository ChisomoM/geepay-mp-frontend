import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/lib/context/useAuth';
import { useMarketplace } from '@/lib/context/useMarketplace';
import { useMarketplaceCapabilities } from '@/hooks/useMarketplaceCapabilities';
import { useAsync } from '@/hooks/useAsync';
import { ownerApi } from '@/lib/api/services';
import { normalizeMenuCategoryList, normalizeProductList } from '@/lib/normalizeApi';
import { BranchSelector } from '../stores/BranchSelector';
import { ErrorState } from '@/components/common/ErrorState';
import { TableSkeleton } from '@/components/common/Skeleton';
import { ProductModifiersPanel } from '../products/ProductModifiersPanel';

function CategoryAssignmentRow({ storeId, product, categories, assignedId, onAssigned }) {
  const [saving, setSaving] = useState(false);

  const handleChange = async (categoryId: string) => {
    setSaving(true);
    try {
      await ownerApi.assignProductCategory(storeId, product.id, categoryId);
      onAssigned();
    } finally {
      setSaving(false);
    }
  };

  return (
    <tr className="hover:bg-cream/40">
      <td className="px-4 py-3 font-medium text-charcoal">{product.name}</td>
      <td className="px-4 py-3">
        <select
          value={assignedId ?? ''}
          disabled={saving}
          onChange={(e) => handleChange(e.target.value)}
          className="rounded-lg border border-cream-dark bg-white px-2 py-1.5 text-sm focus:border-forest focus:outline-none focus:ring-1 focus:ring-forest"
        >
          <option value="">Unassigned</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </td>
    </tr>
  );
}

export default function MenuCategoriesPage() {
  const { isStoreOwner } = useAuth();
  const { selectedStore, selectedStoreId } = useMarketplace();
  const capabilities = useMarketplaceCapabilities(selectedStore);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', description: '' });
  const [submitting, setSubmitting] = useState(false);

  const {
    data: categoryData,
    loading: categoriesLoading,
    error: categoriesError,
    retry: retryCategories,
  } = useAsync(
    () => (selectedStoreId ? ownerApi.listMenuCategories(selectedStoreId) : Promise.resolve([])),
    [selectedStoreId],
  );

  const {
    data: productData,
    loading: productsLoading,
    error: productsError,
    retry: retryProducts,
  } = useAsync(
    () => (selectedStoreId ? ownerApi.listProducts(selectedStoreId) : Promise.resolve([])),
    [selectedStoreId],
  );

  const { data: assignmentMap, retry: retryAssignments } = useAsync(
    () => (selectedStoreId ? ownerApi.getProductCategoryMap?.(selectedStoreId) ?? Promise.resolve({}) : Promise.resolve({})),
    [selectedStoreId],
  );

  if (!isStoreOwner) return <Navigate to="/portal" replace />;
  if (!capabilities.isFood) return <Navigate to="/portal/owner/products" replace />;

  const categories = normalizeMenuCategoryList(categoryData);
  const products = normalizeProductList(productData);
  const assignments: Record<string, string> = assignmentMap ?? {};

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStoreId) return;
    setSubmitting(true);
    try {
      await ownerApi.createMenuCategory(selectedStoreId, { ...form, sort_order: categories.length });
      setForm({ name: '', description: '' });
      setShowForm(false);
      retryCategories();
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (categoryId: string) => {
    if (!selectedStoreId || !window.confirm('Delete this menu category?')) return;
    await ownerApi.deleteMenuCategory(selectedStoreId, categoryId);
    retryCategories();
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-charcoal">Menu</h1>
          <p className="mt-1 text-sm text-forest-muted">
            Organize your menu into categories and manage add-ons per item.
          </p>
        </div>
        <BranchSelector />
      </header>

      <div className="dashboard-card space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-charcoal">Categories</h2>
          <button
            type="button"
            onClick={() => setShowForm(!showForm)}
            className="rounded-xl bg-forest px-4 py-2 text-sm font-semibold text-cream hover:bg-forest-dark"
          >
            {showForm ? 'Cancel' : '+ Add Category'}
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleCreate} className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="mc-name" className="mb-1 block text-xs font-medium text-forest-muted">Name</label>
              <input
                id="mc-name"
                required
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                className="field-input"
              />
            </div>
            <div>
              <label htmlFor="mc-description" className="mb-1 block text-xs font-medium text-forest-muted">Description</label>
              <input
                id="mc-description"
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                className="field-input"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="auth-sign-in-btn sm:col-span-2 rounded-xl py-2.5 text-sm font-semibold text-white disabled:opacity-60"
            >
              {submitting ? 'Saving…' : 'Save Category'}
            </button>
          </form>
        )}

        {categoriesLoading ? (
          <TableSkeleton rows={3} cols={2} />
        ) : categoriesError ? (
          <ErrorState error={categoriesError} onRetry={retryCategories} />
        ) : categories.length === 0 ? (
          <p className="text-sm text-forest-muted">No categories yet.</p>
        ) : (
          <ul className="divide-y divide-cream-dark">
            {categories.map((c) => (
              <li key={c.id} className="flex items-center justify-between py-2">
                <div>
                  <p className="font-medium text-charcoal">{c.name}</p>
                  {c.description && <p className="text-xs text-forest-muted">{c.description}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(c.id)}
                  className="text-xs font-medium text-red-600 hover:underline"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="dashboard-card space-y-4">
        <h2 className="text-lg font-semibold text-charcoal">Assign products to categories</h2>
        {productsLoading ? (
          <TableSkeleton rows={4} cols={2} />
        ) : productsError ? (
          <ErrorState error={productsError} onRetry={retryProducts} />
        ) : products.length === 0 ? (
          <p className="text-sm text-forest-muted">No products yet — add products in Catalog first.</p>
        ) : (
          <div className="overflow-hidden rounded-xl border border-cream-dark">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-cream-dark bg-cream/60 text-[11px] font-medium uppercase tracking-wide text-forest-muted">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Category</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-dark">
                {products.map((p) => (
                  <CategoryAssignmentRow
                    key={p.id}
                    storeId={selectedStoreId}
                    product={p}
                    categories={categories}
                    assignedId={assignments[p.id]}
                    onAssigned={retryAssignments}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="dashboard-card space-y-4">
        <h2 className="text-lg font-semibold text-charcoal">Add-ons &amp; modifiers</h2>
        {productsLoading ? (
          <TableSkeleton rows={2} cols={1} />
        ) : products.length === 0 ? (
          <p className="text-sm text-forest-muted">Add products first to configure add-ons.</p>
        ) : (
          <ProductModifiersPanel storeId={selectedStoreId} products={products} />
        )}
      </div>
    </div>
  );
}
