import { Link, useParams } from 'react-router-dom';
import { storefrontApi } from '@/lib/api/services';
import { getMockDineInOrder } from '@/lib/mockData/dineInOrders.mock';
import { resolveStoreSlug, storeHomePath } from '@/lib/storeRouting';
import { useAsync } from '@/hooks/useAsync';
import { getStoreTheme } from '@/lib/utils';
import { DEFAULT_CURRENCY } from '@/lib/locale';
import { OrderReceipt } from '@/components/storefront/OrderReceipt';
import { Skeleton } from '@/components/common/Skeleton';
import { ErrorState } from '@/components/common/ErrorState';

/** Public, unauthenticated order tracking — reached from a receipt link after checkout. */
export default function OrderTrackingPage() {
  const { store_slug: storeSlugParam, orderId } = useParams();
  const homePath = storeHomePath(storeSlugParam);

  const { data: storeData, loading: storeLoading } = useAsync(async () => {
    const slug = await resolveStoreSlug(storeSlugParam);
    return storefrontApi.getStoreBySlug(slug);
  }, [storeSlugParam]);

  const storeId = storeData?.id;
  const currency = storeData?.currency ?? DEFAULT_CURRENCY;
  const { primary: brandColor } = getStoreTheme(storeData);

  const {
    data: order,
    loading: orderLoading,
    error: orderError,
    retry,
  } = useAsync(async () => {
    if (!storeId || !orderId) return null;
    try {
      const data = await storefrontApi.getOrder(storeId, orderId);
      return data.order ?? data;
    } catch (err) {
      const mockOrder = await getMockDineInOrder(storeId, orderId);
      if (mockOrder) return mockOrder;
      throw err;
    }
  }, [storeId, orderId]);

  if (storeLoading || orderLoading) {
    return (
      <div className="mx-auto max-w-lg space-y-4 bg-cream p-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full rounded-3xl" />
      </div>
    );
  }

  if (orderError || !order) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream p-4">
        <ErrorState error={orderError ?? new Error('Order not found')} onRetry={retry} title="Order not found" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream px-4 py-8">
      <div className="mx-auto max-w-md space-y-4">
        <Link to={homePath} className="text-sm text-forest-muted hover:text-forest">
          ← Back to store
        </Link>
        <OrderReceipt order={order} currency={currency} brandColor={brandColor} />
      </div>
    </div>
  );
}
