import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { BranchSelector } from '../../components/merchant/BranchSelector';
import { useMarketplace } from '../../context/MarketplaceContext';
import { useMarketplaceCapabilities } from '../../hooks/useMarketplaceCapabilities';
import { ProductVariantForm } from '../../components/variants/ProductVariantForm';
import { ProductTable } from '../../components/portal/owner/OwnerPanels';
import { ownerApi } from '@/lib/api/services';
import { useState } from 'react';

export default function MerchantProductsPage() {
  const { isStoreOwner } = useAuth();
  const { selectedStore, selectedStoreId } = useMarketplace();
  const { category, usesInventory } = useMarketplaceCapabilities(selectedStore);
  const [submitting, setSubmitting] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  if (!isStoreOwner) return <Navigate to="/portal" replace />;

  const handleCreate = async (payload) => {
    if (!selectedStoreId) return;
    setSubmitting(true);
    try {
      await ownerApi.createProduct(selectedStoreId, payload);
      setRefreshKey((k) => k + 1);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-charcoal">
            {usesInventory ? 'Product Catalog' : 'Service Menu'}
          </h1>
          <p className="mt-1 text-sm text-forest-muted">
            {usesInventory
              ? 'Manage inventory with dynamic size and attribute variants.'
              : 'Configure bookable services and appointment slots.'}
          </p>
        </div>
        <BranchSelector />
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="dashboard-card">
          <ProductVariantForm
            category={category}
            onSubmit={handleCreate}
            submitting={submitting}
          />
        </div>
        <div key={refreshKey}>
          <ProductTable storeId={selectedStoreId} />
        </div>
      </div>
    </div>
  );
}
