import { useState, useEffect } from 'react';
import { ownerApi } from '../../../services/api';
import { normalizeStoreList } from '../../../utils/normalizeApi';
import { useAsync } from '../../../hooks/useAsync';
import { formatCurrency } from '../../../utils/format';
import { ErrorState } from '../../common/ErrorState';
import { TableSkeleton } from '../../common/Skeleton';

export function StoreSelector({ storeId, onSelect }) {
  const { data, loading, error, retry } = useAsync(() => ownerApi.listStores(), []);

  const stores = normalizeStoreList(data);

  useEffect(() => {
    if (stores.length > 0 && !storeId && onSelect) {
      onSelect(stores[0].id);
    }
  }, [stores, storeId, onSelect]);

  if (loading) return <TableSkeleton rows={1} cols={3} />;
  if (error) return <ErrorState error={error} onRetry={retry} />;

  if (stores.length === 0) {
    return <p className="text-sm text-forest-muted">No stores assigned to your account.</p>;
  }

  return (
    <select
      value={storeId ?? stores[0]?.id ?? ''}
      onChange={(e) => onSelect(e.target.value)}
      className="rounded-lg border border-cream-dark bg-white px-3 py-2 text-sm font-medium text-charcoal focus:border-forest focus:outline-none focus:ring-1 focus:ring-forest"
    >
      {stores.map((s) => (
        <option key={s.id} value={s.id}>
          {s.name}
        </option>
      ))}
    </select>
  );
}

export function ProductTable({ storeId }) {
  const { data, loading, error, retry } = useAsync(
    () => (storeId ? ownerApi.listProducts(storeId) : Promise.resolve([])),
    [storeId],
  );
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: '',
    sku: '',
    price: '',
    stock_quantity: '',
    description: '',
    image_url: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);

  const products = Array.isArray(data) ? data : data?.items ?? data?.data ?? [];

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFormError(null);
    try {
      await ownerApi.createProduct(storeId, {
        ...form,
        stock_quantity: parseInt(form.stock_quantity, 10) || 0,
      });
      setShowForm(false);
      setForm({ name: '', sku: '', price: '', stock_quantity: '', description: '', image_url: '' });
      retry();
    } catch (err) {
      setFormError(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (productId) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await ownerApi.deleteProduct(storeId, productId);
      retry();
    } catch {
      /* handled by UI state */
    }
  };

  if (!storeId) return null;
  if (loading) return <TableSkeleton rows={5} cols={5} />;
  if (error) return <ErrorState error={error} onRetry={retry} />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-charcoal">Products</h2>
        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className="rounded-xl bg-forest px-4 py-2 text-sm font-semibold text-cream hover:bg-forest-dark"
        >
          {showForm ? 'Cancel' : '+ Add Product'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="dashboard-card grid gap-3 sm:grid-cols-2">
          {['name', 'sku', 'price', 'stock_quantity', 'description', 'image_url'].map((field) => (
            <div key={field} className={field === 'description' || field === 'image_url' ? 'sm:col-span-2' : ''}>
              <label htmlFor={`p-${field}`} className="mb-1 block text-xs font-medium capitalize text-forest-muted">
                {field.replace('_', ' ')}
              </label>
              <input
                id={`p-${field}`}
                required={['name', 'sku', 'price'].includes(field)}
                value={form[field]}
                onChange={(e) => setForm((f) => ({ ...f, [field]: e.target.value }))}
                className="field-input"
              />
            </div>
          ))}
          {formError && <div className="sm:col-span-2"><ErrorState error={formError} /></div>}
          <button
            type="submit"
            disabled={submitting}
            className="auth-sign-in-btn sm:col-span-2 rounded-xl py-2.5 text-sm font-semibold text-white disabled:opacity-60"
          >
            {submitting ? 'Saving…' : 'Save Product'}
          </button>
        </form>
      )}

      <div className="dashboard-card overflow-hidden p-0">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-cream-dark bg-cream/60 text-[11px] font-medium uppercase tracking-wide text-forest-muted">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cream-dark">
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-cream/40">
                <td className="px-4 py-3 font-medium text-charcoal">{p.name}</td>
                <td className="px-4 py-3 text-forest-muted">{p.sku}</td>
                <td className="px-4 py-3">{formatCurrency(p.price)}</td>
                <td className="px-4 py-3">{p.stock_quantity ?? '—'}</td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => handleDelete(p.id)}
                    className="text-xs font-medium text-red-600 hover:underline"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const ORDER_COLUMNS = [
  { key: 'pending_payment', label: 'Pending Payment', color: 'border-amber-400' },
  { key: 'paid', label: 'Paid', color: 'border-blue-400' },
  { key: 'fulfilled', label: 'Fulfilled', color: 'border-green-400' },
  { key: 'cancelled', label: 'Cancelled', color: 'border-gray-400' },
];

export function OrderKanban({ storeId, orders: externalOrders, onStatusChange, capabilities }) {
  const { data, loading, error, retry } = useAsync(
    () => (storeId && !externalOrders ? ownerApi.listOrders(storeId) : Promise.resolve([])),
    [storeId, externalOrders],
  );

  const orders = externalOrders ?? (Array.isArray(data) ? data : data?.items ?? data?.data ?? []);

  const lanes = capabilities?.kanbanLanes ?? ORDER_COLUMNS.map((col) => ({
    key: col.key,
    label: col.label,
    statuses: [col.key],
    color: col.color,
  }));

  const handleStatusChange = async (orderId, payload) => {
    const body = typeof payload === 'string' ? { status: payload } : payload;
    try {
      if (onStatusChange) {
        await onStatusChange(orderId, body);
      } else {
        await ownerApi.updateOrderStatus(storeId, orderId, body);
        retry();
      }
    } catch {
      /* silent */
    }
  };

  if (!storeId && !externalOrders) return null;
  if (!externalOrders && loading) return <TableSkeleton rows={3} cols={4} />;
  if (!externalOrders && error) return <ErrorState error={error} onRetry={retry} />;

  const grouped = lanes.reduce((acc, lane) => {
    acc[lane.key] = orders.filter((o) =>
      (lane.statuses ?? [lane.key]).includes(o.status ?? 'pending_payment'),
    );
    return acc;
  }, {});

  const laneColors = {
    pending_payment: 'border-t-amber-400',
    incoming: 'border-t-amber-400',
    paid: 'border-t-blue-400',
    scheduled: 'border-t-blue-400',
    preparing: 'border-t-forest-muted',
    active: 'border-t-forest',
    fulfilled: 'border-t-green-400',
    cancelled: 'border-t-gray-400',
  };

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {lanes.map((lane) => (
        <div
          key={lane.key}
          className={`rounded-xl border border-cream-dark border-t-4 bg-white p-3 shadow-sm ${lane.color ?? laneColors[lane.key] ?? 'border-t-forest'}`}
        >
          <h3 className="mb-3 text-sm font-semibold text-charcoal">
            {lane.label}
            <span className="ml-1 text-xs text-forest-muted">({grouped[lane.key]?.length ?? 0})</span>
          </h3>
          <ul className="max-h-[28rem] space-y-2 overflow-y-auto">
            {(grouped[lane.key] ?? []).length === 0 ? (
              <li className="py-4 text-center text-xs text-forest-muted">No orders</li>
            ) : (
              grouped[lane.key].map((order) => {
                const next = capabilities?.getNextStatus?.(order.status ?? 'pending_payment')?.[0];
                return (
                  <li key={order.id} className="rounded-lg border border-cream-dark p-3 text-xs">
                    <p className="font-semibold text-charcoal">
                      #{order.order_number ?? order.id?.slice(0, 8)}
                    </p>
                    <p className="text-forest-muted">{order.customer_phone ?? '—'}</p>
                    <p className="mt-1 font-medium">{formatCurrency(order.total ?? order.total_amount)}</p>
                    {next && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(order.id, { status: next })}
                        className="mt-2 rounded-lg bg-forest px-2 py-1 text-cream"
                      >
                        Advance
                      </button>
                    )}
                  </li>
                );
              })
            )}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function AnalyticsCards({ storeId }) {
  const { data, loading } = useAsync(
    () => (storeId ? ownerApi.listOrders(storeId) : Promise.resolve([])),
    [storeId],
  );

  const orders = Array.isArray(data) ? data : data?.items ?? data?.data ?? [];
  const paidOrders = orders.filter((o) => ['paid', 'fulfilled', 'completed'].includes(o.status));
  const revenue = paidOrders.reduce((sum, o) => sum + (parseFloat(o.total ?? o.total_amount) || 0), 0);
  const pending = orders.filter((o) => o.status === 'pending_payment').length;

  if (loading) return <TableSkeleton rows={1} cols={3} />;

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {[
        { label: 'Total Revenue', value: formatCurrency(revenue), icon: '💰' },
        { label: 'Paid Orders', value: paidOrders.length, icon: '✅' },
        { label: 'Pending Payment', value: pending, icon: '⏳' },
      ].map((card) => (
        <div key={card.label} className="dashboard-card">
          <p className="text-xs text-forest-muted">{card.label}</p>
          <p className="mt-1 text-2xl font-bold text-charcoal">
            <span aria-hidden="true" className="mr-1">{card.icon}</span>
            {card.value}
          </p>
        </div>
      ))}
    </div>
  );
}
