# Geepay E-Commerce Frontend

Mobile-first React storefront and merchant portal for African SME e-commerce with USSD/M-Pesa QR checkout.

## Stack

- **React 19** + Vite
- **React Router** for multi-tenant routing
- **Tailwind CSS 4** (system fonts, lightweight)
- **Native `fetch`** via `src/utils/apiWrapper.js` — no Axios
- **React Context** for auth and cart state

## Quick Start

```bash
npm install
npm run dev
```

Ensure the backend API is running at `http://localhost:8080` (see `Geepay-Ecom.postman_collection.json`).

Copy `.env.example` to `.env` and adjust `VITE_API_BASE_URL` if needed.

## Routes

| Route | Description |
|-------|-------------|
| `/` | **Default store landing page** (customer entry point) |
| `/checkout` | Checkout for the default store |
| `/store/:store_slug` | Multi-tenant storefront by slug |
| `/store/:store_slug/checkout` | Checkout for a specific store |
| `/portal/login` | Merchant/admin login |
| `/portal/admin/*` | System admin (RBAC: `system_admin`) |
| `/portal/owner/*` | Store owner dashboard (RBAC: `store_owner`) |

## Features

- **Multi-tenant storefront** — resolves store by URL slug, applies branding
- **Persistent cart** — localStorage per store; subtotal, delivery, 16% VAT
- **USSD QR checkout** — pure SVG QR encoder (no third-party QR lib); polls payment status
- **Portal RBAC** — admin onboarding, inventory CRUD, order Kanban, revenue analytics
- **Network resilience** — offline detection, skeleton loaders, retry buttons

## API

All endpoints mirror the Postman collection. Implemented checkout flow:

- `POST /stores/:storeId/checkout` → returns `ussd_payload`, `qr_data`, `order`
- `GET /stores/:storeId/orders/:orderId/payment-qr` → poll payment status

## Security Notes

- No `dangerouslySetInnerHTML` — QR rendered as React SVG elements
- Bearer tokens stored in localStorage; attached via `apiWrapper`
- Input displayed as React text nodes (XSS-safe)
# geepay-ecom-frontend
# geepay-mp-frontend
