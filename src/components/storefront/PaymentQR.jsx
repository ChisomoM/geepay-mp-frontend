import { useState } from 'react';
import { QrCodeDisplay } from './QrCodeDisplay';
import { useOrderPolling } from '../../hooks/useOrderPolling';
import { formatCurrency } from '../../utils/format';
import { DEFAULT_CURRENCY } from '../../utils/locale';

export function PaymentQR({
  ussdPayload,
  order,
  storeId,
  currency = DEFAULT_CURRENCY,
  brandColor = '#059669',
  onPaymentConfirmed,
}) {
  const [copied, setCopied] = useState(false);
  const orderId = order?.id;

  const { status, isPaid, confirmPaid, polling, error } = useOrderPolling(
    storeId,
    orderId,
    Boolean(orderId),
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(ussdPayload);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable */
    }
  };

  if (isPaid) {
    return (
      <div className="rounded-xl border-2 border-green-200 bg-green-50 p-6 text-center">
        <div className="mb-2 text-4xl" aria-hidden="true">✅</div>
        <h3 className="text-lg font-bold text-green-800">Payment Confirmed!</h3>
        <p className="mt-1 text-sm text-green-700">
          Order #{order?.order_number ?? order?.id?.slice(0, 8)} is paid. Thank you!
        </p>
        {onPaymentConfirmed && (
          <button
            type="button"
            onClick={onPaymentConfirmed}
            className="mt-4 rounded-lg px-6 py-2 text-sm font-semibold text-white"
            style={{ backgroundColor: brandColor }}
          >
            Continue Shopping
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <h3 className="mb-1 text-center text-lg font-bold">Pay with Mobile Money</h3>
      <p className="mb-4 text-center text-sm text-gray-500">
        Scan the QR code or dial the USSD code on your phone
      </p>

      {ussdPayload && (
        <div className="mx-auto mb-4 flex justify-center rounded-xl border-2 border-gray-100 bg-white p-4">
          <QrCodeDisplay text={ussdPayload} moduleSize={5} margin={4} />
        </div>
      )}

      <div className="mb-4 rounded-lg bg-gray-50 p-4 text-center">
        <p className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-500">
          USSD Code
        </p>
        <p className="font-mono text-xl font-bold tracking-wider" style={{ color: brandColor }}>
          {ussdPayload}
        </p>
        <button
          type="button"
          onClick={handleCopy}
          className="mt-2 text-xs font-medium text-gray-600 underline hover:text-gray-900"
        >
          {copied ? 'Copied!' : 'Copy dial code'}
        </button>
      </div>

      {order && (
        <div className="mb-4 space-y-1 text-sm text-gray-600">
          <div className="flex justify-between">
            <span>Order</span>
            <span className="font-medium">#{order.order_number ?? order.id?.slice(0, 8)}</span>
          </div>
          <div className="flex justify-between">
            <span>Amount</span>
            <span className="font-bold" style={{ color: brandColor }}>
              {formatCurrency(order.total ?? order.total_amount, currency)}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Status</span>
            <span className="capitalize">{status.replace(/_/g, ' ')}</span>
          </div>
        </div>
      )}

      <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
        <p className="font-semibold">How to pay:</p>
        <ol className="mt-1 list-inside list-decimal space-y-0.5">
          <li>Open your phone camera or M-Pesa app</li>
          <li>Scan the QR code above, or dial the USSD code manually</li>
          <li>Enter your M-Pesa PIN to confirm payment</li>
          <li>Tap &quot;I have paid&quot; below once done</li>
        </ol>
      </div>

      <button
        type="button"
        onClick={confirmPaid}
        disabled={polling}
        className="w-full rounded-xl py-3 text-sm font-semibold text-white transition active:scale-[0.98] disabled:opacity-60"
        style={{ backgroundColor: brandColor }}
      >
        {polling ? 'Checking payment…' : 'I have paid'}
      </button>

      {error && (
        <p className="mt-2 text-center text-xs text-red-600">
          Could not verify payment. We&apos;ll keep checking automatically.
        </p>
      )}
    </div>
  );
}
