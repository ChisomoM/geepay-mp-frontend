import { useCallback } from 'react';
import { ownerApi } from '../../services/api';
import { useRealtimeOrders } from '../../context/RealtimeOrderContext';
import { useMarketplace } from '../../context/MarketplaceContext';
import { useMarketplaceCapabilities } from '../../hooks/useMarketplaceCapabilities';
import { FoodOrderKanban } from '../orders/FoodOrderKanban';
import { OrderKanban } from '../portal/owner/OwnerPanels';
import { Button } from '@/components/ui/button';
import { ErrorState } from '../common/ErrorState';
import { TableSkeleton } from '../common/Skeleton';

export function OrderWorkflowBoard() {
  const { selectedStore, selectedStoreId } = useMarketplace();
  const capabilities = useMarketplaceCapabilities(selectedStore);
  const { orders, loading, error, refreshOrders, soundEnabled, setSoundEnabled, acknowledgeAlerts, hasActiveAlerts } =
    useRealtimeOrders();

  const handleStatusChange = useCallback(
    async (orderId, payload) => {
      if (!selectedStoreId) return;
      await ownerApi.updateOrderStatus(selectedStoreId, orderId, payload);
      await refreshOrders();
    },
    [selectedStoreId, refreshOrders],
  );

  if (!selectedStoreId) {
    return <p className="text-sm text-forest-muted">Select a store branch to view orders.</p>;
  }

  if (loading && !orders.length) return <TableSkeleton rows={3} cols={4} />;
  if (error) return <ErrorState error={error} onRetry={refreshOrders} />;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {hasActiveAlerts && (
            <span className="flex items-center gap-1 rounded-full bg-amber-100 px-2 py-1 text-xs font-medium text-amber-800">
              <span className="h-2 w-2 animate-pulse rounded-full bg-amber-500" />
              New orders
            </span>
          )}
          <label className="flex items-center gap-2 text-xs text-forest-muted">
            <input
              type="checkbox"
              checked={soundEnabled}
              onChange={(e) => setSoundEnabled(e.target.checked)}
              className="rounded text-forest focus:ring-forest"
            />
            Sound alerts
          </label>
        </div>
        {hasActiveAlerts && (
          <Button variant="secondary" size="sm" onClick={acknowledgeAlerts}>
            Acknowledge alerts
          </Button>
        )}
      </div>

      {capabilities.isFood && capabilities.kanbanLanes ? (
        <FoodOrderKanban
          orders={orders}
          lanes={capabilities.kanbanLanes}
          getNextStatus={capabilities.getNextStatus}
          onStatusChange={handleStatusChange}
          store={selectedStore}
        />
      ) : (
        <OrderKanban
          storeId={selectedStoreId}
          orders={orders}
          onStatusChange={handleStatusChange}
          capabilities={capabilities}
        />
      )}
    </div>
  );
}

export default OrderWorkflowBoard;
