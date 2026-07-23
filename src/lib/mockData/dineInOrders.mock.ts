import { createMockCollection, type MockCollection } from './mockClient';
import type { Order } from '@/types/order';

export const dineInOrderCollection: MockCollection<Order> = createMockCollection('dine_in_orders', () => []);

let counter = 0;

function nextOrderNumber() {
  counter += 1;
  return `DI-${Date.now().toString(36).toUpperCase()}${counter}`;
}

/**
 * Fallback order creation for the dine-in/pay-at-counter path, used only
 * when the real backend rejects a checkout it doesn't understand yet
 * (unrecognized fulfillment_type/payment_method/table_id). Builds a
 * plausible Order + a QrCodeDisplay-compatible payload so the existing
 * PaymentQR/receipt UI renders identically either way.
 */
export async function createMockDineInOrder(storeId: string, payload: any) {
  const order = await dineInOrderCollection.create(storeId, {
    store_id: storeId,
    order_number: nextOrderNumber(),
    status: payload.payment_method === 'pay_at_counter' ? 'preparing' : 'pending_payment',
    customer_phone: payload.customer_phone,
    notes: payload.notes,
    fulfillment_type: payload.fulfillment_type,
    payment_method: payload.payment_method,
    table_id: payload.table_id,
    table_number: payload.table_number,
    items: payload.items ?? [],
    total: payload.total,
    total_amount: payload.total,
    currency: payload.currency,
    created_at: new Date().toISOString(),
  } as Partial<Order>);
  return {
    order,
    ussd_payload: payload.payment_method === 'pay_at_counter' ? undefined : '*115*1*1#',
    isMock: true,
  };
}

export async function listDineInOrders(storeId: string): Promise<Order[]> {
  return dineInOrderCollection.list(storeId);
}

export async function getMockDineInOrder(storeId: string, orderId: string): Promise<Order | null> {
  const list = await listDineInOrders(storeId);
  return list.find((o) => o.id === orderId) ?? null;
}
