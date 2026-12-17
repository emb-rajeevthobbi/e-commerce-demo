# Plan and Steering Notes

## Implementation plan

1. **Controller:** Handle optional `category` and `q` in `backend/src/controllers/productController.ts`. Require each supplied value to be a string; reject arrays or objects with HTTP 400. Escape regex metacharacters, use case-insensitive matching, anchor the category match, and search both title and description for `q`.
2. **Route and model:** Leave `backend/src/routes/productRoutes.ts` and `backend/src/models/Product.ts` unchanged; the existing route already invokes the product-list controller, and no schema changes are needed.
3. **Tests:** Extend `backend/tests/api.test.ts` to cover no parameters, category-only and keyword-only matching, combined filters, regex-special input, and invalid or repeated parameters.
4. **Documentation:** Update the README API section with parameter behavior and an example URL.
5. **Verification:** Run `npm test --workspace=backend`, `npm run typecheck --workspace=backend`, and `git diff --check`.

## Decision notes

- **Approved:** Reuse the existing product controller and API test file; keep the product model and route unchanged.
- **Redirected:** Do not pass raw query values into MongoDB `$regex`. Escape regex metacharacters and reject non-string values—including repeated parameters such as `?q=a&q=b`—with HTTP 400.
- **Worktree note:** The controller, tests, and README already reflect this approach. This planning note does not call for additional schema or frontend changes.
