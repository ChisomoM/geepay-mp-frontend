import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { BranchSelector, StoreCategoryBadge } from '../../components/merchant/BranchSelector';
import { OrderWorkflowBoard } from '../../components/merchant/OrderWorkflowBoard';
import { RealtimeOrderProvider } from '../../context/RealtimeOrderContext';
import { useMarketplace } from '../../context/MarketplaceContext';

function OrdersContent() {
  const { selectedStoreId } = useMarketplace();

  return (
    <RealtimeOrderProvider storeId={selectedStoreId} enabled={Boolean(selectedStoreId)}>
      <OrderWorkflowBoard />
    </RealtimeOrderProvider>
  );
}

export default function MerchantOrdersPage() {
  const { isStoreOwner } = useAuth();
  if (!isStoreOwner) return <Navigate to="/portal" replace />;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-charcoal">Order Operations</h1>
            <p className="mt-1 text-sm text-forest-muted">
              Track and advance orders through your workflow board.
            </p>
          </div>
          <StoreCategoryBadge />
        </div>
        <BranchSelector />
      </header>
      <OrdersContent />
    </div>
  );
}
