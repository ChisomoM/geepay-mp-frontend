import { useState, useEffect, useRef, useCallback } from 'react';
import { storefrontApi } from '@/lib/api/services';

const PAID_STATUSES = new Set(['paid', 'fulfilled', 'completed']);
const POLL_INTERVAL_MS = 4000;

export function useOrderPolling(storeId, orderId, enabled = true) {
  const [status, setStatus] = useState('pending_payment');
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(null);
  const [polling, setPolling] = useState(enabled);
  const intervalRef = useRef(null);

  const checkStatus = useCallback(async () => {
    if (!storeId || !orderId) return;
    try {
      const data = await storefrontApi.getPaymentQr(storeId, orderId);
      const orderStatus = data.order?.status ?? data.status ?? 'pending_payment';
      setStatus(orderStatus);
      if (data.order) setOrder(data.order);
      if (PAID_STATUSES.has(orderStatus)) {
        setPolling(false);
      }
      setError(null);
    } catch (err) {
      try {
        const orderData = await storefrontApi.getOrder(storeId, orderId);
        const orderStatus = orderData.status ?? orderData.order?.status ?? 'pending_payment';
        setStatus(orderStatus);
        setOrder(orderData.order ?? orderData);
        if (PAID_STATUSES.has(orderStatus)) setPolling(false);
        setError(null);
      } catch (innerErr) {
        setError(innerErr);
      }
    }
  }, [storeId, orderId]);

  useEffect(() => {
    if (!polling || !enabled) return undefined;
    checkStatus();
    intervalRef.current = setInterval(checkStatus, POLL_INTERVAL_MS);
    return () => clearInterval(intervalRef.current);
  }, [polling, enabled, checkStatus]);

  const confirmPaid = useCallback(() => {
    setPolling(true);
    checkStatus();
  }, [checkStatus]);

  const isPaid = PAID_STATUSES.has(status);

  return { status, order, error, polling, isPaid, confirmPaid, checkStatus };
}
