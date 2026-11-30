# ShopLocal US

[![CI](https://github.com/tasmiasultana669-oss/shoplocal-us/actions/workflows/ci.yml/badge.svg)](https://github.com/tasmiasultana669-oss/shoplocal-us/actions/workflows/ci.yml)

A full-stack e-commerce store built around how online shopping works in the United States: state-based sales tax, server-side price checks, and stock limits. Built with React, Node.js, TypeScript and PostgreSQL, with automated tests from the start.

**🛒 Live demo: [shoplocal-us.vercel.app](https://shoplocal-us.vercel.app)** · Frontend on Vercel, API on Render, database on Neon

> The free API server sleeps when idle, so the first load can take up to a minute. Checkout runs in demo mode: no real payment is taken.

![Product catalog with search, filters and sorting](docs/screenshots/catalog.png)

## Features

- **Product catalog** with search, category and price filters, and sorting
- **Shareable filters:** every search lives in the URL (for example `/?category=Kitchen&sort=price-asc`), so results can be bookmarked or shared
- **Product detail pages** with live stock status
- **Shopping cart** that survives a page refresh, with quantity controls that respect stock
- **US sales tax** calculated from the shopper's shipping state
- **User accounts:** sign up, log in and log out, with a protected account page
- **Checkout:** US address form with ZIP validation, Standard and Express shipping (free Standard over $50), and payment through **Stripe Checkout** in test mode
- **Orders:** saved with a copy of each item's price, stock reduced in a database transaction after payment, and order history on the account page
- **Admin panel:** sales dashboard with low-stock alerts, add/edit/archive products, and move orders through Paid → Shipped → Delivered (or cancel, which restocks the items)
- **Role-based access:** admin routes are checked on the server (`403` for customers), not just hidden in the UI
- **Server-side pricing:** the browser only sends product ids and quantities. Prices, stock limits and totals are always calculated on the server from the database, so a price can't be changed in the browser.
- **Secure login:** passwords are hashed with bcrypt and never stored; the login token is a signed JWT kept in an `httpOnly` cookie that page scripts can't read; login errors don't reveal which emails have accounts
- **Clear error handling:** `400` for bad input, `401` when not logged in, `404` for missing products, `409` for duplicate accounts, `500` for server errors

| Product page | Cart with NY sales tax |
|---|---|
| ![Product detail page](docs/screenshots/product.png) | ![Cart with order summary](docs/screenshots/cart.png) |

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, React Router, Vite |
| Backend | Node.js, Express 5, TypeScript, JWT + bcrypt authentication |
| Database | PostgreSQL (hosted on Neon), Prisma ORM with migrations and a seed script |
| Payments | Stripe Checkout (test mode), with a demo mode when no Stripe key is set |
| Testing | Vitest (unit), Playwright (end-to-end, API and accessibility with axe-core) |
| Hosting | Vercel (frontend), Render (API), Neon (PostgreSQL) |
| CI | GitHub Actions: type checks, lint, build, unit tests and the full Playwright suite on every push |

## Testing

Testing is built into the project, not added at the end. **125 automated tests** run on every push through GitHub Actions.

### Unit tests: 78 (Vitest)
Business rules live in small, pure functions (`server/src/utils`), so they're tested without a database:
- Sales tax by state, including tax-free states, rounding to the cent and invalid states
- Search, filter and sort options turned into database queries, including invalid and negative prices
- Cart totals, shipping rules (free-shipping threshold at exactly $50) and US address/ZIP validation
- Sign-up validation, password hashing, and login tokens (wrong passwords, forged and expired tokens)
- Stripe line items that add up to the order total to the cent
- Admin product form (dollars to cents without floating-point errors) and order status rules

### End-to-end tests: 47 (Playwright)
Real browser tests of complete user journeys, written with the **Page Object Model** (`e2e/pages`) and custom **fixtures** for logged-in customers and admins (`e2e/fixtures`):

| Suite | What it covers |
|---|---|
| Catalog (9) | Search, filters, sorting, shareable filter URLs, sold-out and missing products |
| Cart (6) | Badge and subtotal, quantity controls, state sales tax, refresh persistence, stock limits |
| Accounts (8) | Sign-up validation, duplicate emails, safe login errors, protected pages, `httpOnly` cookie |
| Checkout (5) | Login redirect, ZIP validation, shipping rules, order confirmation and stock decrease |
| Admin (6) | Customers blocked (UI and API `403`), add/edit/archive products, ship/deliver/cancel orders |
| API security (7) | Price tampering ignored, invalid quantities, other users' orders, forged cookies, no password hashes |
| Accessibility (6) | axe-core WCAG 2.1 A/AA scans of the main pages |

The tests start their own copy of the store on separate ports against a **separate test database**, which is reset to known data before each run. A safety check refuses to reset any database whose name doesn't contain `test`.

```bash
# Unit tests
cd server && npm test

# End-to-end tests (first time: create e2e/.env from e2e/.env.example)
cd e2e
npm install
npx playwright install chromium
npm run db:prepare     # create tables in the test database
npm test               # run all 47 tests
npm run test:ui        # or watch them run step by step
```

## Run it locally

You need **Node.js 20.19+, 22.12+ or 24+** and a **PostgreSQL** database (local, or a free one from [Neon](https://neon.tech)).

**1. Backend**
```bash
cd server
npm install
```
Create `server/.env` with your database connection string and a long random secret for login tokens:
```
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE"
JWT_SECRET="any-long-random-text"
# Optional: a Stripe TEST key. Without it, checkout runs in demo mode (no card needed).
STRIPE_SECRET_KEY="sk_test_..."
```
Then set up the database and start the API on http://localhost:4000:
```bash
npx prisma migrate dev     # create the tables
npx prisma generate        # build the typed database client
npx prisma db seed         # add sample products
npm run dev
```

**2. Frontend** (in a second terminal)
```bash
cd client
npm install
npm run dev
```
Open http://localhost:5173.

**3. Make yourself an admin** (after signing up in the store)
```bash
cd server
npm run make-admin -- you@example.com
```
Log out and back in, and an **Admin** link appears in the header.

## Deployment

```
Browser ──► Vercel (React site) ──/api/*──► Render (Express API) ──► Neon (PostgreSQL)
```

- **Vercel** serves the React site and forwards every `/api/...` request to the API (`client/vercel.json`). The browser only ever talks to one website, so the `httpOnly` login cookie stays a secure first-party cookie.
- **Render** runs the API, described in `render.yaml`. Each deploy installs dependencies, generates the Prisma client and applies any new database migrations.
- In production the login cookie is also marked `Secure` (HTTPS only), and the API only accepts requests from the website's address (`CLIENT_URL`).

| Setting (Render) | Value |
|---|---|
| `DATABASE_URL` | Neon connection string |
| `CLIENT_URL` | The Vercel site address |
| `JWT_SECRET` | Generated by Render |
| `STRIPE_SECRET_KEY` | Optional Stripe test key (empty = demo payments) |

## API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/products` | List products. Optional query: `q`, `category`, `minPrice`, `maxPrice` (dollars), `sort` (`newest`, `price-asc`, `price-desc`, `name`) |
| GET | `/api/products/categories` | List of categories |
| GET | `/api/products/:id` | One product (`400` for an invalid id, `404` if not found) |
| GET | `/api/cart/states` | States the store ships to |
| POST | `/api/auth/signup` | Create an account. Body: `{ "name", "email", "password" }` (`400` invalid, `409` email taken) |
| POST | `/api/auth/login` | Log in. Body: `{ "email", "password" }` (`401` if wrong) |
| POST | `/api/auth/logout` | Log out |
| GET | `/api/auth/me` | The logged-in user (`401` if not logged in) |
| GET | `/api/cart/shipping-methods` | Shipping options and prices |
| POST | `/api/orders/checkout` | Place an order (login required). Body: `{ "items", "address", "shippingMethod" }` (`409` if the cart changed) |
| GET | `/api/orders` | The logged-in user's orders |
| GET | `/api/orders/:id` | One of your orders (`404` for anyone else's) |
| GET | `/api/admin/stats` | Admin: revenue, order counts and low-stock products |
| GET, POST | `/api/admin/products` | Admin: list all products (including archived) or add one |
| PUT | `/api/admin/products/:id` | Admin: edit a product |
| PATCH | `/api/admin/products/:id/active` | Admin: archive or restore a product |
| GET | `/api/admin/orders` | Admin: all orders, optionally `?status=PAID` |
| PATCH | `/api/admin/orders/:id/status` | Admin: move an order to its next status (`409` if not allowed) |
| POST | `/api/cart/quote` | Prices a cart from the database. Body: `{ "items": [{ "productId": 1, "quantity": 2 }], "state": "NY" }` |

## Project structure

```
shoplocal-us/
├── .github/workflows/     CI pipeline (GitHub Actions)
├── render.yaml             Render setup for the API
├── client/                 React frontend (vercel.json: hosting and /api forwarding)
│   └── src/
│       ├── pages/          Catalog, product, cart, checkout, order, login, sign-up and account pages
│       │   └── admin/      Dashboard, products, product form and orders
│       ├── components/     Header, product card, admin tabs and login/admin route guards
│       ├── context/        Cart state (saved in localStorage) and login state
│       └── api.ts          All calls to the backend
├── e2e/                    Playwright tests
│   ├── pages/              Page objects
│   ├── fixtures/           Logged-in customer/admin fixtures and test data
│   └── tests/              Catalog, cart, auth, checkout, admin, API security and accessibility tests
└── server/                 Express API
    ├── prisma/             Database schema, migrations, seed script and make-admin script
    └── src/
        ├── routes/         Product, cart, account, order and admin endpoints
        ├── middleware/     Login and admin checks for protected routes
        ├── services/       Cart pricing from the database and Stripe payments
        └── utils/          Tax, shipping, address, search, cart, validation, auth, product-form and order-status logic, with unit tests
```

## Roadmap

- [x] Product catalog with search, filters and sorting
- [x] PostgreSQL database with Prisma migrations and seed data
- [x] Shopping cart with server-side pricing and state sales tax
- [x] User accounts and login
- [x] Checkout with shipping options and Stripe (test mode)
- [x] Admin panel for products and orders
- [x] Playwright end-to-end tests and accessibility checks
- [x] GitHub Actions CI
- [x] Deployment (Vercel + Render + Neon)

## Notes

Sales tax uses simplified state-level base rates for demonstration and is charged on items, not shipping. Real stores also add local taxes (for example, New York City's combined rate is 8.875%).

## Author

**Tasmia Sultana**, Software Development student at City Tech (CUNY), focused on full-stack development and test automation.
GitHub: [@tasmiasultana669-oss](https://github.com/tasmiasultana669-oss)
