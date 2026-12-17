# Issue: Add Category Filter and Keyword Search to `GET /api/products`

## Goal

Allow storefront clients to filter products by `category` and perform a case-insensitive keyword search (`q`) on `GET /api/products`.

## Scope

- Update the `GET /api/products` controller/route in `backend/` to accept optional query parameters:
  - `category`: exact match, case-insensitive.
  - `q`: substring match on `title` or `description`, case-insensitive.
- Add Jest unit/integration tests covering combined and invalid query parameters.
- Update the README API section to document the new query parameters.

## Non-Goals

- No full-text search engine (e.g., Elasticsearch or Algolia) or pagination changes.
- No frontend UI redesign.
- No schema changes or new MongoDB indexes in this PR.

## Constraints

- Escape/sanitize user regex input to prevent ReDoS or NoSQL injection.
- Preserve the existing response shape and behavior when no query parameters are supplied.
- Keep all existing tests and CI checks passing.

## Testable Acceptance Criteria

- [ ] `GET /api/products` with no params returns all products (existing behavior unchanged).
- [ ] `GET /api/products?category=electronics` returns only products in that category (case-insensitive).
- [ ] `GET /api/products?q=wireless` returns products matching `wireless` in `title` or `description`.
- [ ] Special regex characters in `q` (e.g., `q=[a-z`) do not throw a 500 error.
- [ ] `npm test --workspace=backend` and `npm run typecheck --workspace=backend` pass.
