import { useState } from 'react';

import { Link, useNavigate, useParams } from 'react-router-dom';

import { useCart } from '../contexts/CartContext';

import { storefrontApi } from '@/lib/api/services';

import { useAsync } from '../hooks/useAsync';
import { useMarketplaceCapabilities } from '../hooks/useMarketplaceCapabilities';

import { getStoreTheme } from '../utils/format';
import { DEFAULT_CURRENCY, DEFAULT_PHONE_PLACEHOLDER } from '../utils/locale';

import { resolveStoreSlug, storeHomePath } from '../utils/storeRouting';

import { CheckoutSummary } from '../components/storefront/CheckoutSummary';

import { PaymentQR } from '../components/storefront/PaymentQR';
import { ServiceBookingCalendar } from '../components/scheduling/ServiceBookingCalendar';

import { ErrorState } from '../components/common/ErrorState';

import { Skeleton } from '../components/common/Skeleton';



export default function CheckoutPage() {

  const { store_slug: storeSlugParam } = useParams();

  const navigate = useNavigate();

  const { items, totals, store, storeId, checkoutPayload, clearCart } = useCart();

  const homePath = storeHomePath(storeSlugParam);



  const [phone, setPhone] = useState('');

  const [notes, setNotes] = useState('');
  const [fulfillmentType, setFulfillmentType] = useState('self_pickup');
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



  const handleSubmit = async (e) => {

    e.preventDefault();

    if (!activeStoreId || items.length === 0) return;

    setSubmitting(true);

    setSubmitError(null);

    try {

      const result = await storefrontApi.checkout(activeStoreId, checkoutPayload(phone, notes, {
        fulfillment_type: fulfillmentType,
        payment_method: 'mobile_money',
        scheduled_date: booking?.scheduled_date,
        scheduled_time: booking?.scheduled_time,
        delivery_address: booking?.delivery_address,
        delivery_latitude: booking?.delivery_latitude,
        delivery_longitude: booking?.delivery_longitude,
      }));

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

            currency={currency}

            brandColor={brandColor}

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
              <select
                value={fulfillmentType}
                onChange={(e) => setFulfillmentType(e.target.value)}
                className="field-input rounded-full"
              >
                <option value="self_pickup">Self Pickup</option>
                <option value="delivery">Delivery</option>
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

              placeholder="Table 4, extra napkins…"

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

            {submitting ? 'Placing order…' : 'Place Order & Pay'}

          </button>

        </form>

      </div>

    </div>

  );

}


