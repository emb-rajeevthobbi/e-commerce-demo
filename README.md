# E-commerce Demo

A small full-stack storefront with a Next.js client, an Express REST API, and MongoDB persistence. The API calculates order totals and checks stock when orders are placed.

## Tech stack

- **Frontend:** Next.js 15, React 19, TypeScript
- **Backend:** Node.js, Express 5, TypeScript, Mongoose 8
- **Tests:** Jest, Supertest, React Testing Library, jest-dom
- **CI:** GitHub Actions (`.github/workflows/ci.yml`)

## Project structure

```text
.
├── backend/
│   └── src/
│       ├── config/       # MongoDB connection
│       ├── controllers/  # API handlers and request validation
│       ├── middleware/   # ObjectId validation and error handling
│       ├── models/       # Product, User, and Order schemas
│       ├── routes/       # Express API routes
│       └── scripts/      # Database seed script
├── frontend/
│   ├── app/              # Store, cart, and checkout routes
│   ├── components/       # Shared storefront components
│   ├── context/          # Cart state provider
│   └── __tests__/        # Jest and React Testing Library tests
└── .github/
    └── workflows/        # GitHub Actions CI
```

## Prerequisites and environment

- Node.js 22 or later and npm
- MongoDB running locally or a reachable MongoDB instance

Copy the example environment file at the repository root:

```sh
cp .env.example .env
```

`.env.example` defines:

- `MONGODB_URI` — MongoDB connection string (example: `mongodb://127.0.0.1:27017/e-commerce-demo`)
- `PORT` — Express API port (default/example: `4000`)
- `NEXT_PUBLIC_API_URL` — frontend API base URL (example: `http://localhost:4000/api`)

Change these local values as needed. Do not commit credentials or real secrets in `.env`.

## Install, seed, and run locally

From the repository root, install the workspaces from the lockfile:

```sh
npm ci
```

The root `setup` script is also available as `npm run setup` (it runs `npm install`).

Seed eight sample products. The seed uses each product title as its upsert key, so rerunning it does not add duplicate sample products:

```sh
npm run seed --workspace=backend
```

With MongoDB running and `.env` configured, start both servers together:

```sh
npm run dev
```

The frontend is served by Next.js at `http://localhost:3000`; the backend listens on the configured `PORT` (4000 in `.env.example`).

Alternatively, start each process in a separate terminal:

```sh
npm run dev:backend
npm run dev:frontend
```

## Tests and production build

Run both workspace test suites from the root:

```sh
npm test --workspaces --if-present
```

Or run a single suite:

```sh
npm test --workspace=backend
npm test --workspace=frontend
```

The backend tests use Supertest with mocked Mongoose models, so they do not require a live database. Frontend component and checkout tests use Jest and React Testing Library.

Build both workspaces for production:

```sh
npm run build
```

For static type checks:

```sh
npm run typecheck
```

## REST API

All API routes use the `/api` prefix. Successful reads return `200`, resource creation returns `201`, invalid requests return `400`, and missing resources return `404`.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Backend health check |
| `GET` | `/api/products` | List products |
| `GET` | `/api/products/:id` | Get a product by MongoDB ObjectId |
| `POST` | `/api/products` | Create a product (`title`, `description`, `price`, `stock`, `category`; optional `imageUrl`) |
| `POST` | `/api/users` | Register a customer (`name`, `email`; optional `address`; public registration assigns the `customer` role) |
| `GET` | `/api/users/:id` | Get a user by MongoDB ObjectId |
| `POST` | `/api/orders` | Create an order from either `userId` or customer details and an `items` array of `{ productId, quantity }`; the server calculates the total and checks stock |
| `GET` | `/api/orders` | List orders |
| `GET` | `/api/orders/:id` | Get an order by MongoDB ObjectId |

`GET /api/products` accepts optional query parameters: `category` matches a category exactly, ignoring case, and `q` searches for a case-insensitive substring in the product title or description. When both are provided, results must match both filters. For example, `/api/products?category=electronics&q=wireless`.

Orders preserve a product title, price, and image snapshot for each item. Quantities must be positive integers.

## CI

`.github/workflows/ci.yml` runs on pull requests and pushes to `main`. Separate backend and frontend jobs install dependencies with `npm ci`, run the workspace test suite, and build that workspace for production. Neither workspace currently defines a lint script; the workflow reports that linting is skipped. CI uses dummy local MongoDB and API URLs rather than real secrets.
