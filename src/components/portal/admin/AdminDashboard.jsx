import { useState } from 'react';
import { Link } from 'react-router-dom';
import { DUMMY_PLATFORM, formatGmv } from './adminDashboardData';
import { CURRENCY_OPTIONS, DEFAULT_CURRENCY } from '../../../utils/locale';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

const STATUS_STYLES = {
  completed: 'bg-sage text-forest',
  active: 'bg-sage text-forest',
  pending: 'bg-red-50 text-red-600',
  'in progress': 'bg-amber-50 text-amber-700',
  inactive: 'bg-cream-dark text-forest-muted',
};

function StatusBadge({ status }) {
  const key = status?.toLowerCase() ?? 'pending';
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[key] ?? STATUS_STYLES.pending}`}>
      {status}
    </span>
  );
}

function TrendBadge({ value, up, light }) {
  return (
    <span className={`inline-flex items-center gap-0.5 text-xs font-medium ${
      light ? 'text-sage' : up ? 'text-forest' : 'text-red-500'
    }`}>
      <svg className="h-3 w-3" viewBox="0 0 12 12" fill="none" aria-hidden="true">
        {up ? (
          <path d="M6 2.5L9.5 7H2.5L6 2.5Z" fill="currentColor" />
        ) : (
          <path d="M6 9.5L2.5 5H9.5L6 9.5Z" fill="currentColor" />
        )}
      </svg>
      {value}
    </span>
  );
}

function StatIcon({ type }) {
  const icons = {
    orders: (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
      </svg>
    ),
    vendors: (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a4 4 0 00-4-4h-1M9 20H4v-2a4 4 0 014-4h1m4-4a4 4 0 11-8 0 4 4 0 018 0zm6 0a4 4 0 11-8 0 4 4 0 018 0z" />
      </svg>
    ),
    tickets: (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
      </svg>
    ),
  };
  return (
    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cream text-forest-muted">
      {icons[type]}
    </span>
  );
}

function ActivityIcon({ type }) {
  const base = 'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs';
  const styles = {
    package: `${base} bg-sage text-forest`,
    payment: `${base} bg-forest/10 text-forest`,
    vendor: `${base} bg-cream-dark text-forest-muted`,
    store: `${base} bg-forest text-cream`,
    payout: `${base} bg-forest-muted/20 text-forest-muted`,
  };
  const labels = { package: '📦', payment: '💳', vendor: '👤', store: '🏪', payout: '💰' };
  return <span className={styles[type] ?? styles.package} aria-hidden="true">{labels[type] ?? '•'}</span>;
}

export function AdminDashboardHeader({ userName }) {
  const firstName = userName?.split(' ')?.[0] ?? 'Admin';
  return (
    <header>
      <h1 className="text-2xl font-bold tracking-tight text-charcoal md:text-[1.75rem]">
        {getGreeting()}, {firstName}
      </h1>
      <p className="mt-1 text-sm text-forest-muted">
        Stay on top of marketplace health, monitor vendors, and track platform activity.
      </p>
    </header>
  );
}

function PlatformRevenueCard({ data }) {
  const [currency, setCurrency] = useState(data.currency ?? DEFAULT_CURRENCY);

  return (
    <div className="dashboard-card lg:col-span-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-forest-muted">Total Platform GMV</p>
          <p className="mt-1 text-[1.65rem] font-bold leading-tight text-charcoal md:text-3xl">
            {formatGmv(data.totalGmv, currency)}
          </p>
        </div>
        <select
          value={currency}
          onChange={(e) => setCurrency(e.target.value)}
          className="rounded-lg border border-cream-dark bg-cream px-2.5 py-1.5 text-xs font-medium text-forest-muted focus:border-forest focus:outline-none"
          aria-label="Currency"
        >
          {CURRENCY_OPTIONS.map((c) => (
            <option key={c.value} value={c.value}>{c.value}</option>
          ))}
        </select>
      </div>

      <p className="mt-2">
        <span className="inline-flex items-center gap-1 rounded-full bg-sage px-2 py-0.5 text-xs font-semibold text-forest">
          <svg className="h-3 w-3" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
            <path d="M6 2.5L9.5 7H2.5L6 2.5Z" />
          </svg>
          +{data.growthPct}% than last month
        </span>
      </p>

      <div className="mt-5 flex gap-3">
        <Link
          to="/portal/admin/merchants/new"
          className="flex-1 rounded-xl bg-forest py-2.5 text-center text-sm font-semibold text-cream shadow-sm transition hover:bg-forest-dark"
        >
          Onboard Merchant
        </Link>
        <Link
          to="/portal/admin/stores"
          className="flex-1 rounded-xl border border-cream-dark bg-white py-2.5 text-center text-sm font-semibold text-charcoal transition hover:bg-cream"
        >
          Create Store
        </Link>
      </div>

      <div className="mt-6 border-t border-cream-dark pt-5">
        <p className="mb-3 text-sm font-semibold text-charcoal">Vendor Payouts</p>
        <div className="grid gap-2.5 sm:grid-cols-3">
          {data.wallets.map((wallet) => (
            <div
              key={wallet.currency}
              className="rounded-xl border border-cream-dark bg-cream/60 px-3 py-3"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-forest-muted">{wallet.currency}</p>
                <StatusBadge status={wallet.active ? 'Active' : 'Inactive'} />
              </div>
              <p className="mt-1.5 text-base font-bold text-charcoal">
                {wallet.currency} {wallet.balance.toLocaleString()}
              </p>
              <p className="mt-0.5 text-[10px] text-forest-muted">{wallet.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SummaryStatCards({ stats }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:col-span-3">
      {stats.map((card) => (
        <div
          key={card.label}
          className={`dashboard-card relative flex flex-col justify-between p-4 ${
            card.highlight
              ? 'bg-forest text-cream shadow-md'
              : 'bg-white'
          }`}
        >
          {!card.highlight && card.icon && (
            <div className="absolute right-3 top-3">
              <StatIcon type={card.icon} />
            </div>
          )}
          <p className={`text-xs font-medium ${card.highlight ? 'text-cream/75' : 'text-forest-muted'}`}>
            {card.label}
          </p>
          <p className={`mt-3 text-xl font-bold leading-none md:text-2xl ${card.highlight ? 'text-cream' : 'text-charcoal'}`}>
            {card.value}
          </p>
          <div className="mt-2">
            <TrendBadge value={card.trend} up={card.trendUp} light={card.highlight} />
          </div>
        </div>
      ))}
    </div>
  );
}

function SalesVolumeChart({ chart }) {
  const maxBar = Math.max(...chart.months.map((m) => m.gmv + m.commission));

  return (
    <div className="dashboard-card lg:col-span-4">
      <div className="mb-5 flex items-start justify-between">
        <div>
          <p className="text-sm text-forest-muted">{chart.title}</p>
          <p className="text-base font-semibold text-charcoal">{chart.subtitle}</p>
        </div>
        <div className="flex flex-col gap-1.5 text-[10px] text-forest-muted">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-sm bg-forest" />
            GMV
          </span>
          <span className="flex items-center gap-1.5">
            <span className="chart-bar-striped h-2 w-2 rounded-sm" />
            Commission
          </span>
        </div>
      </div>

      <div className="flex h-40 items-end justify-between gap-1 sm:gap-1.5">
        {chart.months.map((bar) => {
          const total = bar.gmv + bar.commission;
          const totalPct = (total / maxBar) * 100;
          const gmvPct = (bar.gmv / total) * totalPct;
          const commPct = (bar.commission / total) * totalPct;
          return (
            <div key={bar.month} className="flex flex-1 flex-col items-center gap-1.5">
              <div className="flex h-32 w-full flex-col justify-end">
                <div className="flex w-full flex-col justify-end overflow-hidden rounded-t-md">
                  <div
                    className="chart-bar-striped w-full"
                    style={{ height: `${commPct}%`, minHeight: commPct > 0 ? '4px' : 0 }}
                  />
                  <div
                    className="w-full bg-forest"
                    style={{ height: `${gmvPct}%`, minHeight: gmvPct > 0 ? '4px' : 0 }}
                  />
                </div>
              </div>
              <span className="text-[10px] font-medium text-forest-muted">{bar.month}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MarketingBudgetCard({ budget }) {
  const pct = Math.round((budget.spent / budget.limit) * 100);

  return (
    <div className="dashboard-card">
      <p className="text-sm font-semibold text-charcoal">{budget.label}</p>
      <p className="mt-1 text-xs text-forest-muted">
        <span className="font-semibold text-charcoal">{formatGmv(budget.spent)}</span>
        {' '}spent out of{' '}
        <span className="font-semibold text-charcoal">{formatGmv(budget.limit)}</span>
      </p>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-cream-dark">
        <div
          className="h-full rounded-full bg-forest transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="mt-2 text-right text-[10px] text-forest-muted">{pct}% used</p>
    </div>
  );
}

function StoreCardVisual({ store }) {
  const isDark = store.variant === 'dark';

  return (
    <div
      className={`store-card-visual relative overflow-hidden rounded-2xl p-4 ${
        isDark ? 'bg-forest text-cream' : 'bg-forest-muted text-cream'
      }`}
    >
      <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/5" />
      <div className="pointer-events-none absolute -bottom-4 -left-4 h-16 w-16 rounded-full bg-white/5" />

      <div className="relative flex items-start justify-between">
        <div className="h-7 w-9 rounded-md bg-gradient-to-br from-amber-200/80 to-amber-400/60" />
        <StatusBadge status={store.status} />
      </div>

      <p className="relative mt-6 font-mono text-sm tracking-[0.2em] opacity-90">
        •••• •••• •••• {store.slug.slice(-4).toUpperCase()}
      </p>
      <div className="relative mt-3 flex items-end justify-between">
        <div>
          <p className="text-[10px] uppercase tracking-wider opacity-60">Store</p>
          <p className="text-sm font-semibold">{store.name}</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] uppercase tracking-wider opacity-60">USSD</p>
          <p className="font-mono text-xs">{store.ussd}</p>
        </div>
      </div>
    </div>
  );
}

function FeaturedStoresSection({ stores }) {
  return (
    <div className="dashboard-card">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm font-semibold text-charcoal">Active Stores</p>
        <Link to="/portal/admin/stores" className="text-xs font-semibold text-forest hover:underline">
          + Add new
        </Link>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {stores.map((store) => (
          <StoreCardVisual key={store.id} store={store} />
        ))}
      </div>
    </div>
  );
}

function RecentActivitiesTable({ activities }) {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(new Set());

  const filtered = activities.filter(
    (a) =>
      !search ||
      a.detail.toLowerCase().includes(search.toLowerCase()) ||
      a.activity.toLowerCase().includes(search.toLowerCase()) ||
      a.orderId.toLowerCase().includes(search.toLowerCase()),
  );

  const toggleAll = () => {
    if (selected.size === filtered.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(filtered.map((a) => a.id)));
    }
  };

  const toggleRow = (id) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="dashboard-card lg:col-span-7">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-charcoal">Recent Activities</p>
        <div className="flex gap-2">
          <div className="relative">
            <svg
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-forest-muted"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M11 18a7 7 0 100-14 7 7 0 000 14z" />
            </svg>
            <input
              type="search"
              placeholder="Search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-lg border border-cream-dark bg-cream py-1.5 pl-8 pr-3 text-xs focus:border-forest focus:outline-none focus:ring-1 focus:ring-forest"
            />
          </div>
          <button
            type="button"
            className="rounded-lg border border-cream-dark px-3 py-1.5 text-xs font-medium text-forest-muted transition hover:bg-cream"
          >
            Filter
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[540px] text-left text-sm">
          <thead>
            <tr className="border-b border-cream-dark text-[11px] font-medium uppercase tracking-wide text-forest-muted">
              <th className="pb-3 pr-2 w-8">
                <input
                  type="checkbox"
                  checked={filtered.length > 0 && selected.size === filtered.length}
                  onChange={toggleAll}
                  className="rounded border-cream-dark text-forest focus:ring-forest"
                  aria-label="Select all"
                />
              </th>
              <th className="pb-3 pr-3">Order ID</th>
              <th className="pb-3 pr-3">Activity</th>
              <th className="pb-3 pr-3">Price</th>
              <th className="pb-3 pr-3">Status</th>
              <th className="pb-3 pr-3">Date</th>
              <th className="pb-3 w-8" />
            </tr>
          </thead>
          <tbody className="divide-y divide-cream-dark/80">
            {filtered.map((row) => (
              <tr key={row.id} className="group hover:bg-cream/40">
                <td className="py-3 pr-2">
                  <input
                    type="checkbox"
                    checked={selected.has(row.id)}
                    onChange={() => toggleRow(row.id)}
                    className="rounded border-cream-dark text-forest focus:ring-forest"
                    aria-label={`Select ${row.orderId}`}
                  />
                </td>
                <td className="py-3 pr-3 font-mono text-xs text-forest-muted">{row.orderId}</td>
                <td className="py-3 pr-3">
                  <div className="flex items-center gap-2.5">
                    <ActivityIcon type={row.icon} />
                    <div>
                      <p className="font-medium text-charcoal">{row.activity}</p>
                      <p className="text-xs text-forest-muted">{row.detail}</p>
                    </div>
                  </div>
                </td>
                <td className="py-3 pr-3 font-medium text-charcoal">{row.price}</td>
                <td className="py-3 pr-3">
                  <StatusBadge status={row.status} />
                </td>
                <td className="py-3 pr-3 text-xs text-forest-muted whitespace-nowrap">{row.date}</td>
                <td className="py-3">
                  <button
                    type="button"
                    className="rounded p-1 text-forest-muted opacity-0 transition group-hover:opacity-100 hover:bg-cream"
                    aria-label="More actions"
                  >
                    <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                    </svg>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminDashboardOverview() {
  const data = DUMMY_PLATFORM;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-12">
        <PlatformRevenueCard data={data} />
        <SummaryStatCards stats={data.stats} />
        <SalesVolumeChart chart={data.chart} />
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <MarketingBudgetCard budget={data.marketingBudget} />
          <FeaturedStoresSection stores={data.featuredStores} />
        </div>
        <RecentActivitiesTable activities={data.activities} />
      </div>
    </div>
  );
}
