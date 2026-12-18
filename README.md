# Aura Farming

A full-stack e-commerce web application for a fashion/essentials store. It includes a customer-facing storefront and a protected admin dashboard for managing products, orders, and users.

## Features

- **Storefront** — browse products, filter and search, view product details, featured products, and new arrivals.
- **Cart** — client-side cart persisted in `localStorage` via Redux Persist.
- **Authentication** — register, log in/out, JWT stored in HTTP-only cookies, forgot/reset password via email.
- **Customer profile** — update name, email, password, and avatar.
- **Checkout** — Stripe Checkout session creation; orders are recorded via a Stripe webhook only after payment succeeds (with stock deduction and idempotency).
- **Order history** — customers can view their own orders; admins can view all orders and update order status.
- **Admin dashboard** — charts and stats (Recharts), product management with rich-text descriptions (TipTap) and image uploads (Cloudinary), user management, and order management. Admin routes are lazy-loaded and role-protected.
- **Theming** — light/dark mode with a no-flash pre-paint script.

## Tech Stack

### Client (`client/`)

| Category | Technologies |
| --- | --- |
| Framework | React 19, TypeScript ~6 |
| Build tool | Vite 8, `@vitejs/plugin-react` |
| Routing | React Router 8 (`react-router`) |
| State / data fetching | Redux Toolkit, RTK Query, Redux Persist |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`), `tw-animate-css` |
| UI components | shadcn-style components, Base UI (`@base-ui/react`), Radix-free primitives, `class-variance-authority`, Lucide icons |
| Forms & validation | React Hook Form, Zod (`@hookform/resolvers`) |
| Tables & charts | TanStack React Table, Recharts |
| Rich text editor | TipTap (`@tiptap/react`, `@tiptap/starter-kit`) |
| Fonts | Geist Variable (`@fontsource-variable/geist`) |
| Linting | Oxlint |

### Server (`server/`)

| Category | Technologies |
| --- | --- |
| Runtime / framework | Node.js, Express 5, TypeScript ~6 |
| Database | MongoDB with Mongoose 9 |
| Auth | JSON Web Tokens (`jsonwebtoken`), `cookie-parser`, `bcryptjs` |
| Payments | Stripe Checkout + signed webhooks |
| File uploads | Multer + Cloudinary |
| Email | Nodemailer (SMTP) |
| Validation | `express-validator`, `validator` |
| Security | `cors`, custom rate limiting, security headers |
| Dev tooling | `ts-node`, `nodemon` |

## Project Structure

```
.
├── client/                  # React + Vite frontend
│   ├── src/
│   │   ├── Pages/           # Route-level pages (storefront, auth, admin, orders)
│   │   ├── components/      # UI, admin, cart, products, auth, profile components
│   │   ├── common/          # NavBar, Footer, SearchBar, etc.
│   │   ├── layouts/         # Main layout wrapper
│   │   ├── store/           # Redux store and RTK Query slices
│   │   ├── schema/          # Zod schemas
│   │   └── types/           # Shared TypeScript types
│   └── vite.config.ts
├── server/                  # Express + MongoDB backend
│   └── src/
│       ├── app.ts           # App entry point, Stripe webhook, middleware
│       ├── routes/          # User, Product, Order routes
│       ├── controllers/     # Route handlers
│       ├── models/          # Mongoose schemas (User, Product, Order, TempCart)
│       ├── middlewares/     # Auth, validation, error handling, rate limiting
│       ├── validators/      # express-validator chains
│       └── utils/           # Cloudinary, email, JWT, async wrapper
├── .agents/                 # Local agent skills/tooling (not app code)
└── README.md
```

## Getting Started

### Prerequisites

- Node.js (recent LTS recommended)
- npm
- MongoDB (local or Atlas)
- A Stripe account with test keys
- A Cloudinary account
- An SMTP account for password-reset emails

### 1. Install dependencies

```bash
cd server && npm install
cd ../client && npm install
```

### 2. Configure environment variables

Create `.env` files in both `server/` and `client/`.

**`server/.env`**

```env
PORT=8000
CLIENT_URL=http://localhost:5173
NODE_ENV=development

# Database
MONGO_LOCAL_URI=mongodb://127.0.0.1:27017/aura-farming
MONGO_URI=

# Auth
JWT_SECRET=

# Cloudinary
CLOUDINARY_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Email (SMTP)
SMTP_HOST=
SMTP_NAME=
SMTP_PORT=
SMTP_PASSWORD=
FROM_NAME=
FROM_EMAIL=

# Stripe
STRIPE_SECRET=
# Comma-separate multiple secrets while rotating between old/new values.
WEBHOOK_SECRET=
```

**`client/.env`**

```env
VITE_MODE=development
VITE_LOCAL_API_URL=http://localhost:8000
VITE_API_URL=
```

When `VITE_MODE` is `development`, the client uses `VITE_LOCAL_API_URL`; otherwise it uses `VITE_API_URL`.

### 3. Run the app

Start the backend (from `server/`):

```bash
npm run dev
```

Start the frontend (from `client/`):

```bash
npm run dev
```

For local checkout testing, forward Stripe webhooks to the server:

```bash
stripe listen --forward-to localhost:4000/stripe/webhook --events checkout.session.completed
```

(Replace the port if you changed `PORT`.)

Use the signing secret printed by `stripe listen` as `WEBHOOK_SECRET` in `server/.env`, then restart the server if it is not running under the dev watcher. If events come from a Dashboard webhook endpoint instead, use that endpoint's signing secret. To accept more than one secret while rotating (for example the Stripe CLI secret and a Dashboard endpoint secret), separate them with commas in `WEBHOOK_SECRET`.

## Available Scripts

### Client

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite dev server |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run Oxlint |

### Server

| Command | Description |
| --- | --- |
| `npm run dev` | Start with nodemon + ts-node |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run compiled server (`node dist/app.js`) |

## API Overview

All routes are prefixed with `/api` unless noted.

### Users

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/register` | Public | Create account (rate-limited) |
| `POST` | `/login` | Public | Log in, sets auth cookie (rate-limited) |
| `POST` | `/logout` | Public | Clear auth cookie |
| `GET` | `/me` | User | Get current user |
| `GET` | `/users` | Admin | List all users |
| `POST` | `/upload` | User | Upload avatar |
| `POST` | `/emailUpdate` | User | Update email |
| `POST` | `/userNameUpdate` | User | Update display name |
| `POST` | `/passwordUpdate` | User | Change password |
| `POST` | `/forgotPasswordReset` | Public | Request password-reset email (rate-limited) |
| `POST` | `/reset-password/:token` | Public | Reset password with token |

### Products

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/product` | Public | Filter/list products |
| `GET` | `/product/new` | Public | New arrivals |
| `GET` | `/product/isfeatured` | Public | Featured products |
| `GET` | `/product/:id` | Public | Product details |
| `GET` | `/filter/meta` | Public | Filter metadata (categories, etc.) |
| `POST` | `/product` | Admin | Create product (multipart image upload) |
| `PUT` | `/product/:id` | Admin | Update product |
| `DELETE` | `/product/:id` | Admin | Delete product |

### Orders

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/create-order` | User | Create Stripe Checkout session |
| `GET` | `/order-success/:session_id` | User | Verify completed checkout session |
| `GET` | `/orders` | User | Current user's orders |
| `GET` | `/orders/all` | Admin | All orders |
| `PATCH` | `/orders/:orderId` | Admin | Update order status |

### Stripe

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/stripe/webhook` | Handles `checkout.session.completed`: verifies signature, creates the order, decrements stock, and clears the temporary cart |
