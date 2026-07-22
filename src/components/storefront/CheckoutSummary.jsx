import { formatCurrency } from '../../utils/format';

export function CheckoutSummary({ items, totals, currency, brandColor }) {
  return (
    <div className="rounded-3xl border border-cream-dark bg-cream-dark/40 p-5 shadow-sm">
      <h3 className="mb-3 font-serif text-lg text-forest">Order Summary</h3>
      <ul className="mb-4 divide-y text-sm">
        {items.map((item) => (
          <li key={item.line_id ?? item.product_id} className="flex justify-between py-2">
            <span>
              {item.name}
              {item.variant_label ? ` (${item.variant_label})` : ''} × {item.quantity}
            </span>
            <span>
              {formatCurrency(parseFloat(item.unit_price ?? item.price) * item.quantity, currency)}
            </span>
          </li>
        ))}
      </ul>
      <div className="space-y-1 border-t pt-3 text-sm">
        <div className="flex justify-between text-forest-muted">
          <span>Subtotal</span>
          <span>{formatCurrency(totals.subtotal, currency)}</span>
        </div>
        <div className="flex justify-between text-forest-muted">
          <span>Delivery estimate</span>
          <span>{formatCurrency(totals.delivery, currency)}</span>
        </div>
        <div className="flex justify-between text-forest-muted">
          <span>VAT (16%)</span>
          <span>{formatCurrency(totals.tax, currency)}</span>
        </div>
        <div className="flex justify-between pt-2 text-base font-bold">
          <span>Total due</span>
          <span style={{ color: brandColor }}>{formatCurrency(totals.total, currency)}</span>
        </div>
      </div>
    </div>
  );
}
