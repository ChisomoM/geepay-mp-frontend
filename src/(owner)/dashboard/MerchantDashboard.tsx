import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useMarketplace } from '@/lib/context/useMarketplace';
import { useAsync } from '@/hooks/useAsync';
import { ownerApi } from '@/lib/api/services';
import { formatCurrency } from '@/lib/utils';
import { normalizeOrderList, getStoreImageUrl } from '@/lib/normalizeApi';
import { BranchSelector } from '../stores/BranchSelector';
import { TableSkeleton } from '@/components/common/Skeleton';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function StatCard({
  label,
  value,
  sub,
  icon,
}: {
  label: string;
  value: string | number;
  sub?: string;
  icon: ReactNode;
}) {
  return (
    <div className="dashboard-card">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm text-forest-muted">{label}</p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-charcoal">{value}</p>
          {sub && <p className="mt-1 text-xs text-forest-muted">{sub}</p>}
        </div>
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cream text-forest-muted">
          {icon}
        </span>
      </div>
    </div>
  );
}

function MerchantStoreCard({ store }) {
  const imageUrl = getStoreImageUrl(store);
  const isActive = store.is_active !== false;

  return (
    <div className="group overflow-hidden rounded-2xl border border-cream-dark bg-white shadow-sm transition hover:shadow-md">
      <div
        className={`relative h-28 ${
          imageUrl ? 'bg-cover bg-center' : 'bg-gradient-to-br from-forest to-forest-muted'
        }`}
        style={imageUrl ? { backgroundImage: `url(${imageUrl})` } : undefined}
      >
        {!imageUrl && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-3xl opacity-40">🏪</span>
          </div>
        )}
        <span
          className={`absolute right-3 top-3 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
            isActive ? 'bg-sage text-forest' : 'bg-cream-dark text-forest-muted'
          }`}
        >
          {isActive ? 'Active' : 'Inactive'}
        </span>
      </div>
      <div className="p-4">
        <p className="font-semibold text-charcoal">{store.name}</p>
        <p className="mt-0.5 text-xs text-forest-muted">
          {store.branch_name ? `${store.branch_name} · ` : ''}
          {store.store_type ?? store.store_category ?? 'Store'}
        </p>
        <div className="mt-3 flex items-center justify-between text-xs">
          <span className="font-mono text-forest-muted">*{store.ussd_code}#</span>
          <a
            href={`/store/${store.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-forest hover:underline"
          >
            View storefront →
          </a>
        </div>
      </div>
    </div>
  );
}

export function MerchantDashboardHeader({ userName }) {
  const firstName = userName?.split(' ')?.[0] ?? 'there';
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-charcoal md:text-[1.75rem]">
          {getGreeting()}, {firstName}
        </h1>
        <p className="mt-1 text-sm text-forest-muted">
          Manage your branches, catalog, and live order operations from one place.
        </p>
      </div>
      <BranchSelector className="min-w-[12rem]" />
    </header>
  );
}

export function MerchantDashboardOverview() {
  const { stores, selectedStoreId, loading: storesLoading } = useMarketplace();
  const { data: ordersData, loading: ordersLoading } = useAsync(
    () => (selectedStoreId ? ownerApi.listOrders(selectedStoreId) : Promise.resolve([])),
    [selectedStoreId],
  );

  const orders = normalizeOrderList(ordersData);
  const paidOrders = orders.filter((o) => ['paid', 'fulfilled', 'completed'].includes(o.status));
  const revenue = paidOrders.reduce(
    (sum, o) => sum + (parseFloat(o.total ?? o.total_amount) || 0),
    0,
  );
  const pending = orders.filter((o) => o.status === 'pending_payment').length;
  const recentOrders = orders.slice(0, 5);

  if (storesLoading) return <TableSkeleton rows={3} cols={3} />;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Branches"
          value={stores.length}
          sub={stores.length === 1 ? '1 active location' : `${stores.length} locations`}
          icon={
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
            </svg>
          }
        />
        <StatCard
          label="Revenue (selected branch)"
          value={ordersLoading ? '…' : formatCurrency(revenue)}
          sub="Paid & fulfilled orders"
          icon={
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <StatCard
          label="Paid orders"
          value={ordersLoading ? '…' : paidOrders.length}
          icon={
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <StatCard
          label="Awaiting payment"
          value={ordersLoading ? '…' : pending}
          icon={
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="dashboard-card lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm font-semibold text-charcoal">Your stores</p>
            <Link
              to="/portal/owner/stores/new"
              className="rounded-full bg-forest px-3 py-1 text-xs font-semibold text-cream hover:bg-forest-dark"
            >
              + Add branch
            </Link>
          </div>
          {stores.length === 0 ? (
            <div className="rounded-xl border border-dashed border-cream-dark bg-cream/40 px-6 py-10 text-center">
              <p className="text-sm font-medium text-charcoal">No stores yet</p>
              <p className="mt-1 text-xs text-forest-muted">
                Create your first branch to start selling on Geepay.
              </p>
              <Link
                to="/portal/owner/stores/new"
                className="mt-4 inline-block rounded-xl bg-forest px-4 py-2 text-sm font-semibold text-cream"
              >
                Create first store
              </Link>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {stores.slice(0, 4).map((store) => (
                <MerchantStoreCard key={store.id} store={store} />
              ))}
            </div>
          )}
          {stores.length > 4 && (
            <Link
              to="/portal/owner/stores"
              className="mt-4 block text-center text-xs font-semibold text-forest hover:underline"
            >
              View all {stores.length} stores
            </Link>
          )}
        </div>

        <div className="dashboard-card lg:col-span-2">
          <p className="mb-4 text-sm font-semibold text-charcoal">Quick actions</p>
          <div className="space-y-2">
            {[
              { to: '/portal/owner/stores/new', label: 'Add new branch', desc: 'Open another location' },
              { to: '/portal/owner/products', label: 'Manage catalog', desc: 'Products & services' },
              { to: '/portal/owner/orders', label: 'Order board', desc: 'Fulfill live orders' },
              { to: '/portal/owner/businesses/new', label: 'Register business', desc: 'Add another entity' },
            ].map((action) => (
              <Link
                key={action.to}
                to={action.to}
                className="flex items-center justify-between rounded-xl border border-cream-dark px-4 py-3 transition hover:border-forest/30 hover:bg-cream/50"
              >
                <div>
                  <p className="text-sm font-medium text-charcoal">{action.label}</p>
                  <p className="text-xs text-forest-muted">{action.desc}</p>
                </div>
                <span className="text-forest-muted">→</span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="dashboard-card">
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm font-semibold text-charcoal">Recent orders</p>
          <Link to="/portal/owner/orders" className="text-xs font-semibold text-forest hover:underline">
            View all
          </Link>
        </div>
        {ordersLoading ? (
          <TableSkeleton rows={3} cols={4} />
        ) : recentOrders.length === 0 ? (
          <p className="py-6 text-center text-sm text-forest-muted">No orders for this branch yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead>
                <tr className="border-b border-cream-dark text-[11px] font-medium uppercase tracking-wide text-forest-muted">
                  <th className="pb-3 pr-4">Order</th>
                  <th className="pb-3 pr-4">Customer</th>
                  <th className="pb-3 pr-4">Amount</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-dark">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-cream/40">
                    <td className="py-3 pr-4 font-medium text-charcoal">
                      #{order.order_number ?? order.id?.slice(0, 8)}
                    </td>
                    <td className="py-3 pr-4 text-forest-muted">{order.customer_phone ?? '—'}</td>
                    <td className="py-3 pr-4">{formatCurrency(order.total ?? order.total_amount)}</td>
                    <td className="py-3">
                      <span className="rounded-full bg-sage px-2 py-0.5 text-xs font-medium capitalize text-forest">
                        {(order.status ?? 'pending').replace(/_/g, ' ')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default MerchantDashboardOverview;
