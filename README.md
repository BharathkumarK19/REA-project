# Fresh Plate POS

A lightweight, experimental restaurant point-of-sale and management demo built with React, TypeScript, Vite, and Tailwind CSS. This project demonstrates core restaurant management features using `localStorage` for persistence — no backend, database, or authentication required.

## Project Purpose

This is a **learning experiment** to evaluate Claude Code + REA capabilities. It is **not** intended to become a production restaurant management system. The demo showcases a full-circle data flow: from menu management and POS billing, through order tracking, to dashboard analytics — all persisting in the browser's `localStorage`.

## Key Features

### 1. Dashboard
- Today's sales (paid orders only) and unpaid sales
- Total orders (all-time)
- Average order value (today's orders)
- Pending / Preparing / Completed order counts
- Unpaid orders count
- Recent orders table with date, items, total, status, and payment status
- Menu overview cards listing all menu items

### 2. POS Billing
- Browse menu items by category (Pizza, Starters, Burgers, South Indian, Beverages, Desserts)
- Add items to cart with "+" / "-" quantity controls
- Remove items from cart
- Subtotal and total calculation (Indian Rupee formatting)
- Place order — creates an order record (status: **Pending**, paid: **Unpaid** by default)
- Newly created orders immediately appear in the **Orders** module and **Dashboard**
- Cart state clears after placement; error feedback for empty cart

### 3. Menu Management
- **Add** a new menu item (validates name, price > 0, category)
- **Edit** an existing menu item (pre-fills form, saves changes, persists to `localStorage`)
- **Delete** a menu item (confirmation dialog)
- Changes reflect immediately in the POS Billing section
- Datalist suggestions for category field

### 4. Order Management
- **Display all orders** from `localStorage` with date, ID, item count, total, preparation status badge, and payment status badge
- **View order details** — expandable panel shows items table (name × qty × line total), total, units, preparation status, payment status, and creation date
- **Update status** between Pending → Preparing → Completed via select control
- **Mark as Paid / Mark as Unpaid** — toggles the `paid` boolean; immediate visual feedback
- **Delete order** — confirmation dialog; removes from `localStorage`
- Order details panel includes an items table with unit price, qty, and line total

## Technology Stack

- **React 18** (Vite)
- **TypeScript** (strict mode)
- **Tailwind CSS v3**
- **Lucide React** (icons)
- `localStorage` for persistence (no backend, database, or API)

## Project Structure

```
restaurant-pos-demo/
├── package.json          # React + Vite + Tailwind + TypeScript deps
├── vite.config.ts       # Vite configuration
├── tsconfig.json        # TypeScript strict configuration
├── postcss.config.js    # PostCSS configuration
├── tailwind.config.js   # Tailwind CSS configuration
├── index.html           # HTML entry point
├── README.md            # Project overview and setup
│
└── src/
    ├── main.tsx         # ReactDOM entry point
    ├── App.tsx          # App shell with sidebar navigation, section switching
    ├── index.css        # Tailwind directives + component-layer styles
    ├── types.ts         # MenuItem, Order, OrderItem interfaces + OrderStatus
    ├── utils.ts         # formatMoney() (INR formatting), newId() helper
    ├── data.ts          # Seed data, loadMenu()/saveMenu(), loadOrders()/saveOrders() with validation/migration
    ├── components/
    │   ├── ui.tsx       # Card, StatCard, Badge, Button, SectionTitle, EmptyState
    │   ├── Dashboard.tsx      # Dashboard with paid/unpaid sales, dynamic counts
    │   ├── POSBilling.tsx   # POS grid, cart, subtotal/total, place order
    │   ├── MenuManagement.tsx  # Add/edit/delete menu items with validation
    │   └── Orders.tsx       # Order list, details panel, status/payment toggles, delete
    └── cdp-eval.js      # CDP helper for Chrome DevTools Protocol inspection
```

## Installation and Local Setup

```bash
cd restaurant-pos-demo
npm install          # installs dependencies (esbuild postinstall warning acceptable)
npm run dev          # starts Vite dev server at http://localhost:5173
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

**Data persistence:** All menu items and orders persist in `localStorage` under keys `pos-demo-menu` and `pos-demo-orders`. Reloading the page preserves changes. To reset, clear browser storage or edit `src/data.ts` to modify seed data.

## How to Run the Application

1.  **Start the server:** `npm run dev`
2.  **Navigation:** Use the top mobile hamburger menu or the desktop sidebar to switch between:
    - **Dashboard** — view sales, order counts, recent orders, menu overview
    - **POS** — browse menu, add items to cart, place orders
    - **Menu** — add, edit, delete menu items
    - **Orders** — view all orders, update status, mark paid/unpaid, delete
3.  **Test workflows:**
    - Add menu items → appear in POS immediately
    - Place an order → appears in Orders list and Dashboard updates (paid/unpaid sales, counts)
    - Update order status → reflected in list and details panel
    - Mark an order paid/unpaid → badge and Dashboard counts update

## Data Persistence and Implementation Overview

- **Single source of truth:** `menu` and `orders` state lives in the `App` component; all mutations flow through persisted handlers (`persistMenu`, `persistOrders`)
- **Validation & migration:** `loadMenu()` and `loadOrders()` validate stored JSON, normalize old data (e.g., default `paid` to `false` for pre-existing orders), and reseed from seed data if storage is corrupt or empty
- **`localStorage` keys:** `pos-demo-menu` (array of `MenuItem`), `pos-demo-orders` (array of `Order` with `items`, `total`, `status`, `paid`, `createdAt`)
- **No backend:** All data is browser-resident; sharing is via the in-memory App state, not a remote database
- **Scope restriction:** No external APIs, authentication, payment gateways, or databases

## REA Experimentation

- **What REA was used for:** The initial phase of this project involved a public website investigation of [Petpooja](https://www.petpooja.com/) using REA MCP tools (`discover_webmcp_tools`, `list_browser_targets`, `inspect_web_page`, `capture_web_screenshot`). REA was used to inspect the DOM, accessibility structure, navigation, and visible page sections of the Petpooja website, and to document observed UI patterns and frontend resources.
- **How it was connected to Claude Code:** REA MCP was configured with Claude Code via the Chrome DevTools Protocol (CDP) endpoint at `http://127.0.0.1:9223`. The Petpooja website was opened in a debugging browser, and REA tools extracted the DOM tree, accessibility roles, script/resource counts, and screenshot evidence.
- **Browser inspection and evidence collection:** REA's `inspect_web_page` provided 2,391 DOM nodes, 814 accessibility nodes, 22 scripts, 8 resources. `capture_web_screenshot` captured viewport PNGs. Evidence was compiled into `PETPOOJA_INVESTIGATION.md`.
- **How it helped validate the demo application:** REA inspection of the Petpooja public website informed the design inspiration for this demo's UI patterns (sidebar navigation, product cards, form controls, tables, badges, modals). The observational data from the Petpooja investigation shaped the feature set and ensured the demo addressed realistic restaurant management workflows.

## Scope and Limitations

- **Experimental demo:** This is not a production POS system. It has no backend, database, authentication, payment gateway, or external API.
- **Client-side only:** Data persists in `localStorage`; no user accounts or multi-user support.
- **Single-user browser:** Data is unique to the browser/profile; not shared across devices or users.
- **No date-fns / date-fns-tz:** Date formatting uses native `Date` methods; relative/locale formatting not implemented.
- **Price formatting:** Uses Indian Rupee (INR) formatting via `Intl.NumberFormat`; other currencies not supported.
- **Responsive breakpoints:** Tailwind defaults; some complex layouts may shift on narrow viewports.

## Acknowledgements

- Inspiration drawn from observed restaurant management SaaS interfaces (notably Petpooja's public website, inspected via REA MCP tools).
- React, Vite, and Tailwind CSS for the rapid development framework.
- Chrome DevTools Protocol and REA MCP for the initial website inspection and evidence-gathering phase.
- Lucide React for the icon set used throughout the demo.

---

**Built with** ❤️ using Claude Code and React Vite Tailwind — an experimental demo for learning purposes only.