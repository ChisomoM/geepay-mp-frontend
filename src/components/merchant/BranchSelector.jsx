import { useMarketplace } from '../../context/MarketplaceContext';
import { useMarketplaceCapabilities } from '../../hooks/useMarketplaceCapabilities';

export function BranchSelector({ className = '' }) {
  const { stores, selectedStoreId, selectStore, loading } = useMarketplace();

  if (loading && !stores.length) {
    return <div className={`skeleton h-10 w-48 rounded-lg ${className}`} />;
  }

  if (stores.length <= 1) {
    return stores[0] ? (
      <span className={`text-sm text-forest-muted ${className}`}>{stores[0].name}</span>
    ) : null;
  }

  return (
    <select
      value={selectedStoreId ?? ''}
      onChange={(e) => selectStore(e.target.value)}
      className={`rounded-lg border border-cream-dark bg-white px-3 py-2 text-sm font-medium text-charcoal focus:border-forest focus:outline-none focus:ring-1 focus:ring-forest ${className}`}
      aria-label="Select branch"
    >
      {stores.map((s) => (
        <option key={s.id} value={s.id}>
          {s.name}
        </option>
      ))}
    </select>
  );
}

export function StoreCategoryBadge() {
  const { selectedStore } = useMarketplace();
  const { categoryLabel } = useMarketplaceCapabilities(selectedStore);
  if (!selectedStore) return null;
  return (
    <span className="rounded-full bg-sage px-2.5 py-0.5 text-xs font-medium text-forest">
      {categoryLabel}
    </span>
  );
}

export default BranchSelector;
