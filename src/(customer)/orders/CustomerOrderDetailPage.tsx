import { Link, Navigate, useParams } from 'react-router-dom';
import { useAuth } from '@/lib/context/useAuth';
import { customerApi } from '@/lib/api/services';
import { useAsync } from '@/hooks/useAsync';
import { DEFAULT_CURRENCY } from '@/lib/locale';
import { OrderReceipt } from '@/components/storefront/OrderReceipt';
import { ErrorState } from '@/components/common/ErrorState';
import { TableSkeleton } from '@/components/common/Skeleton';

export default function CustomerOrderDetailPage() {
  const { isAuthenticated, hasRole } = useAuth();
  const isCustomer = hasRole('customer');
  const { orderId } = useParams();

  const {
    data: order,
    loading,
    error,
    retry,
  } = useAsync(async () => {
    if (!orderId) return null;
    const data = await customerApi.getOrder(orderId);
    return data.order ?? data;
  }, [orderId]);

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isCustomer) return <Navigate to="/portal" replace />;

  return (
    <div className="mx-auto max-w-lg space-y-4 p-4 md:p-8">
      <Link to="/account/ledger" className="text-sm text-forest-muted hover:text-forest">
        ← Back to purchase ledger
      </Link>
      <h1 className="text-2xl font-bold text-charcoal">Order Details</h1>

      {loading ? (
        <TableSkeleton rows={4} cols={2} />
      ) : error ? (
        <ErrorState error={error} onRetry={retry} />
      ) : (
        <OrderReceipt order={order} currency={order?.currency ?? DEFAULT_CURRENCY} />
      )}
    </div>
  );
}
