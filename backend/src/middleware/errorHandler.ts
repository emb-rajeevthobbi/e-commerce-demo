import type { ErrorRequestHandler } from "express";
import mongoose from "mongoose";
import AppError from "./AppError.js";

const errorHandler: ErrorRequestHandler = (error: unknown, _request, response, _next) => {
  let statusCode = 500;
  let message = "Internal server error";

  if (error instanceof AppError) {
    statusCode = error.statusCode;
    message = error.message;
  } else if (error instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    message = error.message;
  } else if (error instanceof mongoose.Error.CastError) {
    statusCode = 400;
    message = "Invalid value";
  } else if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  ) {
    statusCode = 400;
    message = "A record with that value already exists";
  } else if (
    typeof error === "object" &&
    error !== null &&
    "type" in error &&
    error.type === "entity.parse.failed"
  ) {
    statusCode = 400;
    message = "Malformed JSON request body";
  } else if (statusCode === 500) {
    console.error(error);
    if (process.env.NODE_ENV !== "production" && error instanceof Error) {
      message = error.message;
    }
  }

  response.status(statusCode).json({ error: message });
};

export default errorHandler;
