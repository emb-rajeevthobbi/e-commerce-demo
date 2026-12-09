import type { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import AppError from "./AppError.js";

export default function validateObjectId(parameter: string) {
  return (request: Request, _response: Response, next: NextFunction): void => {
    if (!mongoose.isObjectIdOrHexString(request.params[parameter])) {
      next(new AppError(400, `Invalid ${parameter}`));
      return;
    }

    next();
  };
}
