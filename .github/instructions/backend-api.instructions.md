---
applyTo: "backend/src/**/*.ts"
---

# Backend API rules

- Validate `req.query` and `req.params` before use. Narrow values to the expected types; reject arrays, objects, and malformed values with HTTP 400. Do not rely on implicit coercion.
- Escape all regex metacharacters in user-supplied search strings before building MongoDB `$regex` filters. Never pass raw user input as regex syntax or as a MongoDB query object.
- Return structured JSON errors through the shared error handler. Use HTTP 400 for invalid input and 404 for missing resources; never expose stack traces or internal exception details in responses.
- Add Jest route tests for each endpoint's happy path and invalid-input cases, including expected status codes and response shape.
