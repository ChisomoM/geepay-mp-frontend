import { useState } from 'react';
import { formatCurrency } from '@/lib/utils';
import { STATUS_LABELS } from '@/lib/workflows';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/shared/Modal';

function OrderCard({ order, onAdvance, nextStatus, laneColor }) {
  const total = order.total ?? order.total_amount;
  const isDineIn = order.fulfillment_type === 'dine_in';
  const isDelivery = order.fulfillment_type === 'delivery';
  const payAtCounter = order.payment_method === 'pay_at_counter';

  return (
    <li className={`rounded-xl border border-cream-dark bg-white p-3 shadow-sm border-t-2 ${laneColor}`}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold text-charcoal">
            #{order.order_number ?? order.id?.slice(0, 8)}
          </p>
          <p className="text-xs text-forest-muted">{order.customer_phone ?? '—'}</p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <span className="rounded-full bg-cream px-2 py-0.5 text-[10px] font-medium uppercase text-forest-muted">
            {isDineIn ? `Table ${order.table_number ?? '—'}` : isDelivery ? 'Delivery' : 'Pickup'}
          </span>
          {payAtCounter && (
            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-medium uppercase text-amber-800">
              Pay at counter
            </span>
          )}
        </div>
      </div>
      <p className="mt-2 font-medium text-charcoal">{formatCurrency(total)}</p>
      {order.notes && <p className="mt-1 text-xs text-forest-muted">{order.notes}</p>}
      {nextStatus && (
        <Button
          type="button"
          size="sm"
          className="mt-3 w-full"
          onClick={() => onAdvance(order, nextStatus)}
        >
          → {STATUS_LABELS[nextStatus] ?? nextStatus}
        </Button>
      )}
    </li>
  );
}

export function DispatchPanel({ order, open, onClose, onDispatch }) {
  const [notes, setNotes] = useState('Rider assigned');
  const [submitting, setSubmitting] = useState(false);
  const fee = order?.delivery_fee ?? '0';
  const payload = order?.dispatch_payload;

  const handleDispatch = async () => {
    setSubmitting(true);
    try {
      await onDispatch?.({ status: 'dispatched', notes });
      onClose?.();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="External Dispatch"
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={handleDispatch} disabled={submitting}>
            {submitting ? 'Dispatching…' : 'Transmit to Aggregator'}
          </Button>
        </>
      }
    >
      <div className="space-y-4 text-sm">
        <div className="rounded-xl bg-cream/60 p-4">
          <p className="text-xs text-forest-muted">Delivery fee window</p>
          <p className="text-lg font-bold text-charcoal">{formatCurrency(fee)}</p>
          {order?.delivery_address && (
            <p className="mt-2 text-xs text-forest-muted">
              {order.delivery_address.line1}, {order.delivery_address.city}
            </p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-forest-muted">Dispatch notes</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            className="field-input w-full"
          />
        </div>

        {payload && (
          <div>
            <p className="mb-1 text-xs font-medium text-forest-muted">Dispatch metadata packet</p>
            <pre className="max-h-40 overflow-auto rounded-lg bg-charcoal p-3 text-xs text-cream">
              {JSON.stringify(payload, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </Modal>
  );
}

export function FoodOrderKanban({ orders, lanes, getNextStatus, onStatusChange, store: _store }) {
  const [dispatchOrder, setDispatchOrder] = useState(null);

  const grouped = lanes.reduce((acc, lane) => {
    acc[lane.key] = orders.filter((o) =>
      lane.statuses.includes(o.status ?? 'pending_payment'),
    );
    return acc;
  }, {});

  const laneColors = {
    incoming: 'border-t-amber-400',
    preparing: 'border-t-blue-400',
    ready: 'border-t-forest',
    out: 'border-t-forest-muted',
  };

  const handleAdvance = async (order, nextStatus) => {
    if (nextStatus === 'dispatched' && order.fulfillment_type === 'delivery') {
      setDispatchOrder(order);
      return;
    }
    await onStatusChange?.(order.id, { status: nextStatus });
  };

  return (
    <>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {lanes.map((lane) => (
          <div key={lane.key} className="rounded-2xl border border-cream-dark bg-cream/30 p-3">
            <h3 className="mb-3 flex items-center justify-between text-sm font-semibold text-charcoal">
              {lane.label}
              <span className="rounded-full bg-white px-2 py-0.5 text-xs text-forest-muted">
                {grouped[lane.key]?.length ?? 0}
              </span>
            </h3>
            <ul className="space-y-2 max-h-[28rem] overflow-y-auto">
              {(grouped[lane.key] ?? []).length === 0 ? (
                <li className="py-8 text-center text-xs text-forest-muted">No orders</li>
              ) : (
                grouped[lane.key].map((order) => {
                  const next = getNextStatus?.(order.status ?? 'pending_payment', order.fulfillment_type)?.[0];
                  return (
                    <OrderCard
                      key={order.id}
                      order={order}
                      nextStatus={next}
                      laneColor={laneColors[lane.key]}
                      onAdvance={handleAdvance}
                    />
                  );
                })
              )}
            </ul>
          </div>
        ))}
      </div>

      <DispatchPanel
        order={dispatchOrder}
        open={Boolean(dispatchOrder)}
        onClose={() => setDispatchOrder(null)}
        onDispatch={(payload) => onStatusChange?.(dispatchOrder.id, payload).then(() => setDispatchOrder(null))}
      />
    </>
  );
}

export default FoodOrderKanban;
