import { Navigate } from 'react-router-dom';
import { useCallback } from 'react';
import { useMarketplace } from '@/lib/context/useMarketplace';
import { useMarketplaceCapabilities } from '@/hooks/useMarketplaceCapabilities';
import { canManageKitchenOrders } from '@/lib/storeConfig';
import { DINE_IN_KANBAN_LANES } from '@/lib/workflows';
import { RealtimeOrderProvider } from '@/lib/context/realtime-order';
import { useRealtimeOrders } from '@/lib/context/useRealtimeOrder';
import { ownerApi } from '@/lib/api/services';
import { FoodOrderKanban } from './FoodOrderKanban';
import { ErrorState } from '@/components/common/ErrorState';
import { TableSkeleton } from '@/components/common/Skeleton';

function KitchenBoard({ store }) {
  const { selectedStoreId } = useMarketplace();
  const capabilities = useMarketplaceCapabilities(store);
  const { orders, loading, error, refreshOrders } = useRealtimeOrders();

  const handleStatusChange = useCallback(
    async (orderId, payload) => {
      if (!selectedStoreId) return;
      await ownerApi.updateOrderStatus(selectedStoreId, orderId, payload);
      await refreshOrders();
    },
    [selectedStoreId, refreshOrders],
  );

  if (loading && !orders.length) return <TableSkeleton rows={3} cols={4} />;
  if (error) return <ErrorState error={error} onRetry={refreshOrders} />;

  const dineInOrders = orders.filter((o) => o.fulfillment_type === 'dine_in');

  return (
    <FoodOrderKanban
      orders={dineInOrders}
      lanes={DINE_IN_KANBAN_LANES}
      getNextStatus={capabilities.getNextStatus}
      onStatusChange={handleStatusChange}
      store={store}
    />
  );
}

/**
 * Restricted view for waiter/kitchen staff — dine-in orders only, advance
 * status only. No access to store settings, products, or other portal tabs.
 */
export default function KitchenDisplayPage() {
  const { selectedStore, selectedStoreId, memberRole } = useMarketplace();
  const capabilities = useMarketplaceCapabilities(selectedStore);

  if (!canManageKitchenOrders(memberRole)) return <Navigate to="/portal" replace />;
  if (!capabilities.isFood) return <Navigate to="/portal/owner" replace />;

  if (!selectedStoreId) {
    return <p className="text-sm text-forest-muted">Select a store branch to view the kitchen board.</p>;
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-charcoal">Kitchen</h1>
        <p className="mt-1 text-sm text-forest-muted">Dine-in orders for this branch.</p>
      </header>

      <RealtimeOrderProvider storeId={selectedStoreId} enabled>
        <KitchenBoard store={selectedStore} />
      </RealtimeOrderProvider>
    </div>
  );
}
