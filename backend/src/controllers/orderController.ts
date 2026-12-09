import type { Request, Response } from "express";
import mongoose from "mongoose";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import User from "../models/User.js";
import AppError from "../middleware/AppError.js";
import {
  optionalString,
  payloadObject,
  requiredString,
  validEmail,
} from "./validation.js";

type OrderLineInput = { productId: string; quantity: number };

export async function getOrders(_request: Request, response: Response): Promise<void> {
  const orders = await Order.find().sort({ createdAt: -1 });
  response.status(200).json(orders);
}

export async function getOrderById(request: Request, response: Response): Promise<void> {
  const order = await Order.findById(request.params.id);
  if (!order) throw new AppError(404, "Order not found");
  response.status(200).json(order);
}

function parseOrderLines(value: unknown): OrderLineInput[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new AppError(400, "items must be a non-empty array");
  }

  return value.map((item, index) => {
    const line = payloadObject(item, `items[${index}]`);
    const productId = requiredString(line, "productId");
    if (!mongoose.isObjectIdOrHexString(productId)) {
      throw new AppError(400, `items[${index}].productId is invalid`);
    }
    const quantity = line.quantity;
    if (typeof quantity !== "number" || !Number.isSafeInteger(quantity) || quantity <= 0) {
      throw new AppError(400, `items[${index}].quantity must be a positive integer`);
    }
    return { productId, quantity };
  });
}

export async function createOrder(request: Request, response: Response): Promise<void> {
  const payload = payloadObject(request.body);
  const lines = parseOrderLines(payload.items);
  const userId = payload.userId;
  const customerPayload = payload.customer;

  if ((userId === undefined) === (customerPayload === undefined)) {
    throw new AppError(400, "Provide either userId or customer details");
  }

  let customer: { name: string; email: string; address: string } | undefined;
  let validatedUserId: mongoose.Types.ObjectId | undefined;

  if (userId !== undefined) {
    if (typeof userId !== "string" || !mongoose.isObjectIdOrHexString(userId)) {
      throw new AppError(400, "userId is invalid");
    }
    validatedUserId = new mongoose.Types.ObjectId(userId);
    const user = await User.findById(validatedUserId);
    if (!user) throw new AppError(404, "User not found");
    customer = { name: user.name, email: user.email, address: user.address ?? "" };
  } else {
    const input = payloadObject(customerPayload, "customer");
    customer = {
      name: requiredString(input, "name"),
      email: validEmail(requiredString(input, "email")),
      address: optionalString(input, "address"),
    };
  }

  const quantities = new Map<string, number>();
  for (const line of lines) {
    const key = line.productId.toLowerCase();
    const quantity = (quantities.get(key) ?? 0) + line.quantity;
    if (!Number.isSafeInteger(quantity)) {
      throw new AppError(400, "Combined product quantity is too large");
    }
    quantities.set(key, quantity);
  }

  const productIds = [...quantities.keys()];
  const products = await Product.find({ _id: { $in: productIds } });
  if (products.length !== productIds.length) {
    throw new AppError(404, "One or more products were not found");
  }

  const productById = new Map(products.map((product) => [product.id, product]));
  const orderItems = productIds.map((productId) => {
    const product = productById.get(productId);
    if (!product) throw new AppError(404, "One or more products were not found");
    return {
      productId: product._id,
      productSnapshot: {
        title: product.title,
        price: product.price,
        imageUrl: product.imageUrl ?? "",
      },
      quantity: quantities.get(productId)!,
    };
  });

  const reserved: Array<{ productId: string; quantity: number }> = [];
  const order = await (async () => {
    try {
      for (const item of orderItems) {
        const quantity = item.quantity;
        const result = await Product.updateOne(
          { _id: item.productId, stock: { $gte: quantity } },
          { $inc: { stock: -quantity } },
        );
        if (result.modifiedCount !== 1) {
          throw new AppError(400, `Insufficient stock for ${item.productSnapshot.title}`);
        }
        reserved.push({ productId: item.productId.toString(), quantity });
      }

      const totalCents = orderItems.reduce((total, item) => {
        const unitPriceCents = Math.round(item.productSnapshot.price * 100);
        const lineTotalCents = unitPriceCents * item.quantity;
        const updatedTotal = total + lineTotalCents;
        if (!Number.isSafeInteger(lineTotalCents) || !Number.isSafeInteger(updatedTotal)) {
          throw new AppError(400, "Order total is too large");
        }
        return updatedTotal;
      }, 0);
      return await Order.create({
        ...(validatedUserId ? { userId: validatedUserId } : { customer }),
        items: orderItems,
        totalAmount: totalCents / 100,
      });
    } catch (error) {
      try {
        for (const reservation of reserved) {
          await Product.updateOne(
            { _id: reservation.productId },
            { $inc: { stock: reservation.quantity } },
          );
        }
      } catch (rollbackError) {
        console.error("Failed to restore inventory after order creation failed", rollbackError);
        throw new AppError(500, "Order could not be completed; contact support");
      }
      throw error;
    }
  })();
  response.status(201).json(order);
}
