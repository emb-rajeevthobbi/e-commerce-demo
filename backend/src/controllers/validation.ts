import AppError from "../middleware/AppError.js";

export type Payload = Record<string, unknown>;

export function payloadObject(value: unknown, field = "Request body"): Payload {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new AppError(400, `${field} must be an object`);
  }
  return value as Payload;
}

export function requiredString(payload: Payload, field: string): string {
  const value = payload[field];
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new AppError(400, `${field} is required and must be a non-empty string`);
  }
  return value.trim();
}

export function optionalString(payload: Payload, field: string): string {
  const value = payload[field];
  if (value === undefined) return "";
  if (typeof value !== "string") {
    throw new AppError(400, `${field} must be a string`);
  }
  return value.trim();
}

export function nonNegativeNumber(payload: Payload, field: string): number {
  const value = payload[field];
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    throw new AppError(400, `${field} must be a non-negative number`);
  }
  return value;
}

export function nonNegativePrice(payload: Payload, field: string): number {
  const value = nonNegativeNumber(payload, field);
  const cents = Math.round(value * 100);
  if (
    !Number.isSafeInteger(cents) ||
    Math.abs(value * 100 - cents) >= 1e-7
  ) {
    throw new AppError(400, `${field} must be a valid amount with at most two decimal places`);
  }
  return value;
}

export function nonNegativeInteger(payload: Payload, field: string): number {
  const value = payload[field];
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) {
    throw new AppError(400, `${field} must be a non-negative integer`);
  }
  return value;
}

export function validEmail(value: string): string {
  const email = value.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new AppError(400, "email must be a valid email address");
  }
  return email;
}
