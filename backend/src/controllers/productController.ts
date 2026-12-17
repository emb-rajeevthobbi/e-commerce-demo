import type { Request, Response } from "express";
import Product from "../models/Product.js";
import AppError from "../middleware/AppError.js";
import {
  nonNegativeInteger,
  nonNegativePrice,
  optionalString,
  payloadObject,
  requiredString,
} from "./validation.js";

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function getProducts(request: Request, response: Response): Promise<void> {
  const { category, q } = request.query;
  if (category !== undefined && typeof category !== "string") {
    throw new AppError(400, "category must be a string");
  }
  if (q !== undefined && typeof q !== "string") {
    throw new AppError(400, "q must be a string");
  }

  const filter: {
    category?: { $regex: string; $options: string };
    $or?: Array<
      { title: { $regex: string; $options: string } } | { description: { $regex: string; $options: string } }
    >;
  } = {};
  if (category) {
    filter.category = { $regex: `^${escapeRegex(category)}$`, $options: "i" };
  }
  if (q) {
    const keyword = { $regex: escapeRegex(q), $options: "i" };
    filter.$or = [{ title: keyword }, { description: keyword }];
  }

  const query = Object.keys(filter).length === 0 ? Product.find() : Product.find(filter);
  const products = await query.sort({ createdAt: -1 });
  response.status(200).json(products);
}

export async function getProductById(request: Request, response: Response): Promise<void> {
  const product = await Product.findById(request.params.id);
  if (!product) throw new AppError(404, "Product not found");
  response.status(200).json(product);
}

export async function createProduct(request: Request, response: Response): Promise<void> {
  const payload = payloadObject(request.body);
  const product = await Product.create({
    title: requiredString(payload, "title"),
    description: requiredString(payload, "description"),
    price: nonNegativePrice(payload, "price"),
    stock: nonNegativeInteger(payload, "stock"),
    imageUrl: optionalString(payload, "imageUrl"),
    category: requiredString(payload, "category"),
  });
  response.status(201).json(product);
}
