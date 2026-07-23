import { formatCurrency } from '@/lib/utils';

export function CheckoutSummary({ items, totals, currency, brandColor }) {
  return (
    <div className="rounded-3xl border border-cream-dark bg-cream-dark/40 p-5 shadow-sm">
      <h3 className="mb-3 font-serif text-lg text-forest">Order Summary</h3>
      <ul className="mb-4 divide-y text-sm">
        {items.map((item) => {
          const modifiersTotal = (item.modifiers ?? []).reduce(
            (sum, m) => sum + (parseFloat(String(m.price_delta ?? 0)) || 0),
            0,
          );
          const lineTotal = (parseFloat(item.unit_price ?? item.price) + modifiersTotal) * item.quantity;
          return (
            <li key={item.line_id ?? item.product_id} className="py-2">
              <div className="flex justify-between">
                <span>
                  {item.name}
                  {item.variant_label ? ` (${item.variant_label})` : ''} × {item.quantity}
                </span>
                <span>{formatCurrency(lineTotal, currency)}</span>
              </div>
              {item.modifiers?.length > 0 && (
                <p className="mt-0.5 text-xs text-forest-muted">
                  {item.modifiers.map((m) => m.name).join(', ')}
                </p>
              )}
              {item.item_notes && (
                <p className="mt-0.5 text-xs italic text-forest-muted">“{item.item_notes}”</p>
              )}
            </li>
          );
        })}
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
