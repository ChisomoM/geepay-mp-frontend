import { DEFAULT_CURRENCY, DEFAULT_LOCALE } from '../../../utils/locale';

export const DUMMY_PLATFORM = {
  totalGmv: 689372,
  currency: DEFAULT_CURRENCY,
  growthPct: 5,
  region: 'Zambia',

  wallets: [
    { currency: 'ZMW', balance: 412500, label: 'Zambian Kwacha', active: true },
    { currency: 'USD', balance: 18620, label: 'US Dollar', active: true },
    { currency: 'ZMW', balance: 90672, label: 'Vendor float', active: false },
  ],

  stats: [
    {
      label: 'Platform Commission',
      value: 'ZMW 95,420',
      trend: '+8.2%',
      trendUp: true,
      highlight: true,
    },
    {
      label: 'Total Orders',
      value: '1,284',
      trend: '+3.1%',
      trendUp: true,
      icon: 'orders',
    },
    {
      label: 'Active Vendors',
      value: '48',
      trend: '+2 new',
      trendUp: true,
      icon: 'vendors',
    },
    {
      label: 'Support Tickets',
      value: '12',
      trend: '-18%',
      trendUp: false,
      icon: 'tickets',
    },
  ],

  chart: {
    title: 'Total GMV',
    subtitle: 'Sales & Commission',
    months: [
      { month: 'Jan', gmv: 42, commission: 18 },
      { month: 'Feb', gmv: 55, commission: 22 },
      { month: 'Mar', gmv: 38, commission: 14 },
      { month: 'Apr', gmv: 62, commission: 28 },
      { month: 'May', gmv: 48, commission: 20 },
      { month: 'Jun', gmv: 70, commission: 32 },
      { month: 'Jul', gmv: 58, commission: 24 },
      { month: 'Aug', gmv: 78, commission: 36 },
    ],
  },

  marketingBudget: {
    spent: 1400,
    limit: 5500,
    label: 'Marketing Budget',
  },

  featuredStores: [
    {
      id: '1',
      name: 'Lusaka Crafts Co.',
      slug: 'lusaka-crafts',
      currency: DEFAULT_CURRENCY,
      ussd: '*252*1001#',
      status: 'Active',
      variant: 'dark',
    },
    {
      id: '2',
      name: 'Kitwe Fresh Market',
      slug: 'kitwe-fresh',
      currency: DEFAULT_CURRENCY,
      ussd: '*252*1002#',
      status: 'Active',
      variant: 'muted',
    },
  ],

  activities: [
    {
      id: '1',
      orderId: '#ORD-7821',
      activity: 'Order fulfilled',
      detail: 'Handwoven basket set',
      price: 'ZMW 4,200',
      status: 'Completed',
      date: '29 Jun 2026',
      icon: 'package',
    },
    {
      id: '2',
      orderId: '#ORD-7820',
      activity: 'Payment received',
      detail: 'Mobile money checkout',
      price: 'ZMW 12,800',
      status: 'Completed',
      date: '29 Jun 2026',
      icon: 'payment',
    },
    {
      id: '3',
      orderId: '#ORD-7819',
      activity: 'Vendor application',
      detail: 'Copperbelt Textiles Ltd.',
      price: '—',
      status: 'Pending',
      date: '28 Jun 2026',
      icon: 'vendor',
    },
    {
      id: '4',
      orderId: '#ORD-7818',
      activity: 'Order processing',
      detail: 'Organic coffee beans (5kg)',
      price: 'ZMW 8,500',
      status: 'In Progress',
      date: '28 Jun 2026',
      icon: 'package',
    },
    {
      id: '5',
      orderId: '#ORD-7817',
      activity: 'Store created',
      detail: 'Ndola Spices',
      price: 'ZMW',
      status: 'Completed',
      date: '27 Jun 2026',
      icon: 'store',
    },
    {
      id: '6',
      orderId: '#ORD-7816',
      activity: 'Payout initiated',
      detail: 'Lusaka Crafts Co.',
      price: 'ZMW 24,100',
      status: 'In Progress',
      date: '27 Jun 2026',
      icon: 'payout',
    },
  ],
};

export function formatGmv(amount, currency = DEFAULT_CURRENCY) {
  return `${currency} ${amount.toLocaleString(DEFAULT_LOCALE, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
