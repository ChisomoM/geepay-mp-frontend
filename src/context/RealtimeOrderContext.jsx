import {
  createContext,
  useContext,
  useState,
  useCallback,
  useRef,
  useEffect,
  useMemo,
} from 'react';
import { ownerApi, normalizeOrdersResponse } from '@/lib/api/services';

const POLL_MS = 5000;
const ALERT_STATUSES = new Set(['pending_payment', 'paid']);

const RealtimeOrderContext = createContext(null);

function playAlertTone() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 880;
    gain.gain.value = 0.08;
    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
    osc.stop(ctx.currentTime + 0.4);
  } catch {
    /* audio unavailable */
  }
}

export function RealtimeOrderProvider({ children, storeId, enabled = true }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const knownIdsRef = useRef(new Set());
  const alertLoopRef = useRef(null);

  const stopAlertLoop = useCallback(() => {
    if (alertLoopRef.current) {
      clearInterval(alertLoopRef.current);
      alertLoopRef.current = null;
    }
  }, []);

  const startAlertLoop = useCallback(() => {
    if (alertLoopRef.current || !soundEnabled) return;
    playAlertTone();
    alertLoopRef.current = setInterval(playAlertTone, 3000);
  }, [soundEnabled]);

  const fetchOrders = useCallback(async () => {
    if (!storeId || !enabled) return;
    setLoading((prev) => (orders.length ? prev : true));
    try {
      const data = await ownerApi.listOrders(storeId);
      const list = normalizeOrdersResponse(data);
      setOrders(list);

      const alertOrders = list.filter((o) => ALERT_STATUSES.has(o.status ?? 'pending_payment'));
      const hasNew = alertOrders.some((o) => !knownIdsRef.current.has(o.id));
      alertOrders.forEach((o) => knownIdsRef.current.add(o.id));

      if (hasNew && soundEnabled) startAlertLoop();
      if (!alertOrders.length) stopAlertLoop();

      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [storeId, enabled, orders.length, soundEnabled, startAlertLoop, stopAlertLoop]);

  useEffect(() => {
    if (!storeId || !enabled) return undefined;
    fetchOrders();
    const id = setInterval(fetchOrders, POLL_MS);
    return () => {
      clearInterval(id);
      stopAlertLoop();
    };
  }, [storeId, enabled, fetchOrders, stopAlertLoop]);

  const acknowledgeAlerts = useCallback(() => {
    stopAlertLoop();
  }, [stopAlertLoop]);

  const value = useMemo(
    () => ({
      orders,
      loading,
      error,
      soundEnabled,
      setSoundEnabled,
      refreshOrders: fetchOrders,
      acknowledgeAlerts,
      hasActiveAlerts: Boolean(alertLoopRef.current),
    }),
    [orders, loading, error, soundEnabled, fetchOrders, acknowledgeAlerts],
  );

  return (
    <RealtimeOrderContext.Provider value={value}>{children}</RealtimeOrderContext.Provider>
  );
}

export function useRealtimeOrders() {
  const ctx = useContext(RealtimeOrderContext);
  if (!ctx) throw new Error('useRealtimeOrders must be used within RealtimeOrderProvider');
  return ctx;
}

export default RealtimeOrderContext;
