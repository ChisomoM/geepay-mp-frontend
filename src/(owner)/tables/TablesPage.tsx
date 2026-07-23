import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/lib/context/useAuth';
import { useMarketplace } from '@/lib/context/useMarketplace';
import { useMarketplaceCapabilities } from '@/hooks/useMarketplaceCapabilities';
import { TableProvider } from '@/lib/context/table';
import { useTable } from '@/lib/context/useTable';
import { BranchSelector } from '../stores/BranchSelector';
import { ErrorState } from '@/components/common/ErrorState';
import { TableSkeleton } from '@/components/common/Skeleton';
import { TableQrCard } from './TableQrCard';

const STATUS_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'available', label: 'Available' },
  { value: 'occupied', label: 'Occupied' },
  { value: 'reserved', label: 'Reserved' },
  { value: 'needs_cleaning', label: 'Needs Cleaning' },
];

const STATUS_COLORS: Record<string, string> = {
  available: 'bg-green-100 text-green-800',
  occupied: 'bg-amber-100 text-amber-800',
  reserved: 'bg-blue-100 text-blue-800',
  needs_cleaning: 'bg-gray-200 text-gray-700',
};

function TablesManager({ store }) {
  const { tables, loading, error, loadTables, createTable, deleteTable, setTableStatus } = useTable();
  const [showForm, setShowForm] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const [form, setForm] = useState({ table_number: '', capacity: '4' });
  const [submitting, setSubmitting] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await createTable({
        table_number: form.table_number,
        label: `Table ${form.table_number}`,
        capacity: parseInt(form.capacity, 10) || undefined,
        status: 'available',
      });
      setForm({ table_number: '', capacity: '4' });
      setShowForm(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (tableId: string) => {
    if (!window.confirm('Delete this table?')) return;
    await deleteTable(tableId);
  };

  if (loading && !tables.length) return <TableSkeleton rows={5} cols={4} />;
  if (error) return <ErrorState error={error} onRetry={loadTables} />;

  return (
    <div className="space-y-6">
      <div className="dashboard-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold text-charcoal">Tables</h2>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setShowQr(!showQr)}
              className="rounded-xl border border-cream-dark px-4 py-2 text-sm font-semibold text-forest-muted hover:border-forest hover:text-forest"
            >
              {showQr ? 'Hide QR codes' : 'Print QR codes'}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(!showForm)}
              className="rounded-xl bg-forest px-4 py-2 text-sm font-semibold text-cream hover:bg-forest-dark"
            >
              {showForm ? 'Cancel' : '+ Add Table'}
            </button>
          </div>
        </div>

        {showForm && (
          <form onSubmit={handleCreate} className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-forest-muted">Table number</label>
              <input
                required
                value={form.table_number}
                onChange={(e) => setForm((f) => ({ ...f, table_number: e.target.value }))}
                className="field-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-forest-muted">Capacity</label>
              <input
                type="number"
                min="1"
                value={form.capacity}
                onChange={(e) => setForm((f) => ({ ...f, capacity: e.target.value }))}
                className="field-input"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="auth-sign-in-btn self-end rounded-xl py-2.5 text-sm font-semibold text-white disabled:opacity-60"
            >
              {submitting ? 'Saving…' : 'Save Table'}
            </button>
          </form>
        )}

        {tables.length === 0 ? (
          <p className="text-sm text-forest-muted">No tables yet.</p>
        ) : showQr ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {tables.map((table) => (
              <TableQrCard key={table.id} store={store} table={table} />
            ))}
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-cream-dark">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-cream-dark bg-cream/60 text-[11px] font-medium uppercase tracking-wide text-forest-muted">
                <tr>
                  <th className="px-4 py-3">Table</th>
                  <th className="px-4 py-3">Capacity</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-dark">
                {tables.map((t) => (
                  <tr key={t.id} className="hover:bg-cream/40">
                    <td className="px-4 py-3 font-medium text-charcoal">{t.label ?? `Table ${t.table_number}`}</td>
                    <td className="px-4 py-3 text-forest-muted">{t.capacity ?? '—'}</td>
                    <td className="px-4 py-3">
                      <select
                        value={t.status ?? 'available'}
                        onChange={(e) => setTableStatus(t.id, e.target.value as any)}
                        className={`rounded-full border-0 px-2.5 py-1 text-xs font-medium ${STATUS_COLORS[t.status ?? 'available']}`}
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleDelete(t.id)}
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
        )}
      </div>
    </div>
  );
}

export default function TablesPage() {
  const { isStoreOwner } = useAuth();
  const { selectedStore, selectedStoreId } = useMarketplace();
  const capabilities = useMarketplaceCapabilities(selectedStore);

  if (!isStoreOwner) return <Navigate to="/portal" replace />;
  if (!capabilities.isFood) return <Navigate to="/portal/owner/products" replace />;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-charcoal">Tables &amp; Seating</h1>
          <p className="mt-1 text-sm text-forest-muted">
            Manage tables and print QR codes customers can scan to order directly from their seat.
          </p>
        </div>
        <BranchSelector />
      </header>

      <TableProvider storeId={selectedStoreId}>
        <TablesManager store={selectedStore} />
      </TableProvider>
    </div>
  );
}
