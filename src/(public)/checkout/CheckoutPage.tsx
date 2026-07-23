import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useCart } from '@/lib/context/useCart';
import { storefrontApi } from '@/lib/api/services';
import { useAsync } from '@/hooks/useAsync';
import { useMarketplaceCapabilities } from '@/hooks/useMarketplaceCapabilities';
import { getStoreTheme } from '@/lib/utils';
import { DEFAULT_CURRENCY, DEFAULT_PHONE_PLACEHOLDER } from '@/lib/locale';
import { resolveStoreSlug, storeHomePath } from '@/lib/storeRouting';
import { normalizeTableList } from '@/lib/normalizeApi';
import { createMockDineInOrder } from '@/lib/mockData/dineInOrders.mock';
import { CheckoutSummary } from '@/components/storefront/CheckoutSummary';
import { PaymentQR } from '@/components/storefront/PaymentQR';
import { ServiceBookingCalendar } from '@/components/scheduling/ServiceBookingCalendar';
import { ErrorState } from '@/components/common/ErrorState';
import { Skeleton } from '@/components/common/Skeleton';

export default function CheckoutPage() {
  const { store_slug: storeSlugParam } = useParams();
  const [searchParams] = useSearchParams();
  const tableParam = searchParams.get('table');
  const navigate = useNavigate();
  const { items, totals, store, storeId, checkoutPayload, clearCart } = useCart();
  const homePath = storeHomePath(storeSlugParam);

  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [fulfillmentType, setFulfillmentType] = useState('self_pickup');
  const [paymentMethod, setPaymentMethod] = useState('mobile_money');
  const [booking, setBooking] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [checkoutResult, setCheckoutResult] = useState(null);

  const { data: storeData, loading: storeLoading } = useAsync(async () => {
    const slug = await resolveStoreSlug(storeSlugParam);
    return storefrontApi.getStoreBySlug(slug);
  }, [storeSlugParam]);

  const activeStore = store ?? storeData;
  const activeStoreId = storeId ?? storeData?.id;
  const { primary: brandColor } = getStoreTheme(activeStore);
  const currency = activeStore?.currency ?? DEFAULT_CURRENCY;
  const capabilities = useMarketplaceCapabilities(activeStore);
  const loading = storeLoading;

  const { data: tableData } = useAsync(
    () => (capabilities.isFood && tableParam && activeStoreId ? storefrontApi.listTables(activeStoreId) : Promise.resolve([])),
    [capabilities.isFood, tableParam, activeStoreId],
  );
  const validTable = normalizeTableList(tableData).find((t) => t.table_number === tableParam) ?? null;

  useEffect(() => {
    if (validTable) setFulfillmentType('dine_in');
  }, [validTable]);

  const isDineIn = capabilities.isFood && fulfillmentType === 'dine_in';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!activeStoreId || items.length === 0) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const payload: any = checkoutPayload(phone, notes, {
        fulfillment_type: fulfillmentType,
        payment_method: isDineIn ? paymentMethod : 'mobile_money',
        scheduled_date: booking?.scheduled_date,
        scheduled_time: booking?.scheduled_time,
        delivery_address: booking?.delivery_address,
        delivery_latitude: booking?.delivery_latitude,
        delivery_longitude: booking?.delivery_longitude,
        table_id: validTable?.id,
        table_number: validTable?.table_number,
      });
      payload.total = totals.total;
      payload.currency = currency;

      let result;
      try {
        result = await storefrontApi.checkout(activeStoreId, payload);
      } catch (err) {
        // The real backend doesn't recognize dine_in/pay_at_counter/table_id yet —
        // fall back to a mock order so the flow stays demoable. Non-dine-in
        // checkouts keep failing loudly, since that path is real and working.
        if (isDineIn) {
          result = await createMockDineInOrder(activeStoreId, payload);
        } else {
          throw err;
        }
      }
      setCheckoutResult(result);
      clearCart();
    } catch (err) {
      setSubmitError(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-lg bg-cream p-4">
        <Skeleton className="h-8 w-32" />
      </div>
    );
  }

  if (checkoutResult) {
    return (
      <div className="min-h-screen bg-cream px-4 py-8">
        <div className="mx-auto max-w-md">
          <PaymentQR
            ussdPayload={checkoutResult.ussd_payload ?? checkoutResult.qr_data}
            order={checkoutResult.order}
            storeId={activeStoreId}
            storeSlugParam={storeSlugParam}
            currency={currency}
            brandColor={brandColor}
            isMock={Boolean(checkoutResult.isMock)}
            onPaymentConfirmed={() => navigate(homePath)}
          />
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-cream p-4">
        <p className="text-forest-muted">Your cart is empty.</p>
        <Link
          to={homePath}
          className="rounded-full bg-forest px-6 py-2.5 text-sm font-semibold text-white hover:bg-forest-dark"
        >
          Back to store
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream px-4 py-6">
      <div className="mx-auto max-w-lg space-y-4">
        <Link to={homePath} className="text-sm text-forest-muted hover:text-forest">
          ← Back to store
        </Link>
        <h1 className="font-serif text-2xl text-forest">Checkout</h1>

        <CheckoutSummary
          items={items}
          totals={totals}
          currency={currency}
          brandColor={brandColor}
        />

        <form onSubmit={handleSubmit} className="space-y-4 rounded-3xl border border-cream-dark bg-white p-5 shadow-sm">
          {!capabilities.isService && (
            <div>
              <label className="mb-1 block text-sm font-medium text-charcoal">Fulfillment</label>
              {validTable ? (
                <p className="rounded-full bg-sage px-4 py-2 text-sm font-medium text-forest">
                  Dine-in — Table {validTable.table_number}
                </p>
              ) : (
                <select
                  value={fulfillmentType}
                  onChange={(e) => setFulfillmentType(e.target.value)}
                  className="field-input rounded-full"
                >
                  <option value="self_pickup">Self Pickup</option>
                  <option value="delivery">Delivery</option>
                  {capabilities.isFood && <option value="dine_in">Dine-in</option>}
                </select>
              )}
            </div>
          )}

          {isDineIn && (
            <div>
              <label className="mb-1 block text-sm font-medium text-charcoal">Payment</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="field-input rounded-full"
              >
                <option value="mobile_money">Pay now (Mobile Money)</option>
                <option value="pay_at_counter">Pay at counter</option>
              </select>
            </div>
          )}

          {capabilities.supportsScheduling && (
            <ServiceBookingCalendar
              showMap={capabilities.category === 'ON_SITE_SERVICE'}
              onBook={setBooking}
            />
          )}

          <div>
            <label htmlFor="phone" className="mb-1 block text-sm font-medium text-charcoal">
              M-Pesa Phone Number
            </label>
            <input
              id="phone"
              type="tel"
              required
              placeholder={DEFAULT_PHONE_PLACEHOLDER}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-full border border-cream-dark px-4 py-2.5 text-sm focus:border-forest/30 focus:outline-none focus:ring-1 focus:ring-forest/20"
            />
          </div>
          <div>
            <label htmlFor="notes" className="mb-1 block text-sm font-medium text-charcoal">
              Order notes (optional)
            </label>
            <input
              id="notes"
              type="text"
              placeholder={isDineIn ? 'Any special requests…' : 'Delivery instructions, gate code…'}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-full border border-cream-dark px-4 py-2.5 text-sm focus:border-forest/30 focus:outline-none focus:ring-1 focus:ring-forest/20"
            />
          </div>

          {submitError && (
            <ErrorState error={submitError} title="Checkout failed" />
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-forest py-3.5 text-sm font-semibold text-white transition hover:bg-forest-dark active:scale-[0.98] disabled:opacity-60"
          >
            {submitting ? 'Placing order…' : isDineIn && paymentMethod === 'pay_at_counter' ? 'Place Order' : 'Place Order & Pay'}
          </button>
        </form>
      </div>
    </div>
  );
}
