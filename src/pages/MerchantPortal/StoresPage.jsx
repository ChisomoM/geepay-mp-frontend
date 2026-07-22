import { Link } from 'react-router-dom';
import { useMarketplace } from '../../context/MarketplaceContext';
import { getStoreImageUrl } from '../../utils/normalizeApi';
import { ErrorState } from '../../components/common/ErrorState';
import { TableSkeleton } from '../../components/common/Skeleton';

function StoreRow({ store }) {
  const imageUrl = getStoreImageUrl(store);
  const isActive = store.is_active !== false;

  return (
    <tr className="hover:bg-cream/40">
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div
            className={`h-10 w-10 shrink-0 rounded-xl bg-cover bg-center ${
              imageUrl ? '' : 'bg-gradient-to-br from-forest to-forest-muted'
            }`}
            style={imageUrl ? { backgroundImage: `url(${imageUrl})` } : undefined}
          />
          <div>
            <p className="font-medium text-charcoal">{store.name}</p>
            <p className="text-xs text-forest-muted">{store.branch_name ?? store.slug}</p>
          </div>
        </div>
      </td>
      <td className="px-4 py-3 text-forest-muted">{store.store_type ?? store.store_category ?? '—'}</td>
      <td className="px-4 py-3 font-mono text-sm">{store.ussd_code ?? '—'}</td>
      <td className="px-4 py-3">{store.currency ?? 'ZMW'}</td>
      <td className="px-4 py-3">
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
            isActive ? 'bg-sage text-forest' : 'bg-cream-dark text-forest-muted'
          }`}
        >
          {isActive ? 'Active' : 'Inactive'}
        </span>
      </td>
      <td className="px-4 py-3">
        <a
          href={`/store/${store.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-medium text-forest hover:underline"
        >
          Storefront
        </a>
      </td>
    </tr>
  );
}

export default function MerchantStoresPage() {
  const { stores, loading, error, refreshStores } = useMarketplace();

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-charcoal">Stores & branches</h1>
          <p className="mt-1 text-sm text-forest-muted">
            All storefronts linked to your merchant account.
          </p>
        </div>
        <Link
          to="/portal/owner/stores/new"
          className="auth-sign-in-btn rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
        >
          + Add store
        </Link>
      </header>

      {loading && !stores.length ? (
        <TableSkeleton rows={4} cols={5} />
      ) : error ? (
        <ErrorState error={error} onRetry={refreshStores} />
      ) : stores.length === 0 ? (
        <div className="dashboard-card py-12 text-center">
          <p className="text-lg font-semibold text-charcoal">No stores yet</p>
          <p className="mt-2 text-sm text-forest-muted">
            Create your first branch to launch a customer-facing storefront.
          </p>
          <Link
            to="/portal/owner/stores/new"
            className="mt-6 inline-block rounded-xl bg-forest px-6 py-2.5 text-sm font-semibold text-cream"
          >
            Create first store
          </Link>
        </div>
      ) : (
        <div className="dashboard-card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-cream-dark bg-cream/60 text-[11px] font-medium uppercase tracking-wide text-forest-muted">
                  <th className="px-4 py-3">Store</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">USSD</th>
                  <th className="px-4 py-3">Currency</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Link</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-dark">
                {stores.map((store) => (
                  <StoreRow key={store.id} store={store} />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
