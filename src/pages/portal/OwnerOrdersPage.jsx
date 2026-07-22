import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { StoreSelector, OrderKanban } from '../../components/portal/owner/OwnerPanels';

export default function OwnerOrdersPage() {
  const { isStoreOwner } = useAuth();
  const [storeId, setStoreId] = useState(null);

  if (!isStoreOwner) return <Navigate to="/portal" replace />;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Order Fulfillment</h1>
        <StoreSelector storeId={storeId} onSelect={setStoreId} />
      </div>
      <OrderKanban storeId={storeId} />
    </div>
  );
}
