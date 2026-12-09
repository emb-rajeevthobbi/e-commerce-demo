import type { Request, Response } from "express";
import User from "../models/User.js";
import AppError from "../middleware/AppError.js";
import { optionalString, payloadObject, requiredString, validEmail } from "./validation.js";

export async function createUser(request: Request, response: Response): Promise<void> {
  const payload = payloadObject(request.body);
  const role = payload.role ?? "customer";
  if (role !== "customer") {
    throw new AppError(400, "New users can only be registered with the customer role");
  }

  const user = await User.create({
    name: requiredString(payload, "name"),
    email: validEmail(requiredString(payload, "email")),
    role,
    address: optionalString(payload, "address"),
  });
  response.status(201).json(user);
}

export async function getUserById(request: Request, response: Response): Promise<void> {
  const user = await User.findById(request.params.id);
  if (!user) throw new AppError(404, "User not found");
  response.status(200).json(user);
}
