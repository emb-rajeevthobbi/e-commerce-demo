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

export async function getProducts(_request: Request, response: Response): Promise<void> {
  const products = await Product.find().sort({ createdAt: -1 });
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
