import { formatCurrency } from '@/lib/utils';
import { DEFAULT_CURRENCY, DEFAULT_LOCALE } from '@/lib/locale';
import { STATUS_LABELS } from '@/lib/workflows';

/** Settled-order receipt — same itemized layout as CheckoutSummary, plus order metadata. */
export function OrderReceipt({ order, currency = DEFAULT_CURRENCY, brandColor = '#059669' }) {
  if (!order) return null;
  const items = Array.isArray(order.items) ? order.items : [];
  const orderCurrency = order.currency ?? currency;

  return (
    <div className="rounded-3xl border border-cream-dark bg-white p-5 shadow-sm print:shadow-none">
      <div className="mb-4 flex items-start justify-between">
        <div>
          <h3 className="font-serif text-lg text-forest">
            Order #{order.order_number ?? order.id?.slice(0, 8)}
          </h3>
          {order.store_name && <p className="text-xs text-forest-muted">{order.store_name}</p>}
          {order.created_at && (
            <p className="text-xs text-forest-muted">
              {new Date(order.created_at).toLocaleString(DEFAULT_LOCALE)}
            </p>
          )}
        </div>
        <span className="rounded-full bg-sage px-3 py-1 text-xs font-medium text-forest">
          {STATUS_LABELS[order.status] ?? order.status ?? 'Pending'}
        </span>
      </div>

      <dl className="mb-4 grid grid-cols-2 gap-2 text-xs text-forest-muted">
        <div>
          <dt className="uppercase tracking-wide">Fulfillment</dt>
          <dd className="mt-0.5 font-medium text-charcoal">
            {order.fulfillment_type === 'dine_in'
              ? `Dine-in${order.table_number ? ` — Table ${order.table_number}` : ''}`
              : order.fulfillment_type === 'delivery'
                ? 'Delivery'
                : 'Self Pickup'}
          </dd>
        </div>
        <div>
          <dt className="uppercase tracking-wide">Payment</dt>
          <dd className="mt-0.5 font-medium text-charcoal">
            {order.payment_method === 'pay_at_counter' ? 'Pay at counter' : 'Mobile Money'}
          </dd>
        </div>
      </dl>

      {items.length > 0 && (
        <ul className="mb-4 divide-y divide-cream-dark text-sm">
          {items.map((item, index) => (
            <li key={item.id ?? item.product_id ?? index} className="py-2">
              <div className="flex justify-between">
                <span>
                  {item.name ?? item.product_name ?? 'Item'} × {item.quantity ?? 1}
                </span>
                {item.price !== undefined && (
                  <span>{formatCurrency(item.price, orderCurrency)}</span>
                )}
              </div>
              {item.modifiers?.length > 0 && (
                <p className="mt-0.5 text-xs text-forest-muted">
                  {item.modifiers.map((m) => m.name).join(', ')}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}

      <div className="flex justify-between border-t border-cream-dark pt-3 text-base font-bold">
        <span>Total</span>
        <span style={{ color: brandColor }}>{formatCurrency(order.total ?? order.total_amount, orderCurrency)}</span>
      </div>

      {order.notes && (
        <p className="mt-3 text-xs italic text-forest-muted">Notes: {order.notes}</p>
      )}

      <button
        type="button"
        onClick={() => window.print()}
        className="mt-4 w-full rounded-full border border-cream-dark py-2 text-xs font-semibold text-forest-muted transition hover:border-forest hover:text-forest print:hidden"
      >
        Print receipt
      </button>
    </div>
  );
}

export default OrderReceipt;
