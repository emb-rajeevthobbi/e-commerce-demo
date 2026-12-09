import dotenv from "dotenv";
import mongoose from "mongoose";
import { fileURLToPath } from "node:url";
import Product from "../models/Product.js";
import { connectDB } from "../config/db.js";

dotenv.config({ path: fileURLToPath(new URL("../../../.env", import.meta.url)) });

interface SeedProduct {
  title: string;
  description: string;
  price: number;
  stock: number;
  imageUrl: string;
  category: string;
}

const sampleProducts: SeedProduct[] = [
  {
    title: "Everyday Ceramic Mug",
    description: "A hand-finished stoneware mug for slow mornings.",
    price: 18,
    stock: 32,
    imageUrl: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d",
    category: "Kitchen",
  },
  {
    title: "Organic Cotton Throw",
    description: "A soft, breathable throw woven from organic cotton.",
    price: 68,
    stock: 12,
    imageUrl: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0",
    category: "Home",
  },
  {
    title: "Canvas Market Tote",
    description: "A sturdy everyday carryall made from recycled canvas.",
    price: 28,
    stock: 25,
    imageUrl: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7",
    category: "Accessories",
  },
  {
    title: "Desk Notebook Set",
    description: "Three thread-bound notebooks with smooth recycled pages.",
    price: 16,
    stock: 40,
    imageUrl: "https://images.unsplash.com/photo-1531346878377-a5be20888e57",
    category: "Stationery",
  },
  {
    title: "Oak Table Lamp",
    description: "A warm, sculptural lamp with a solid oak base.",
    price: 120,
    stock: 8,
    imageUrl: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c",
    category: "Lighting",
  },
  {
    title: "Garden Pruning Shears",
    description: "Comfort-grip carbon steel shears for everyday garden care.",
    price: 34,
    stock: 17,
    imageUrl: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b",
    category: "Garden",
  },
  {
    title: "Botanical Hand Balm",
    description: "A nourishing plant-based balm with a light citrus scent.",
    price: 14,
    stock: 50,
    imageUrl: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b",
    category: "Wellness",
  },
  {
    title: "Recycled Glass Carafe",
    description: "A clear, gently curved carafe made from recycled glass.",
    price: 42,
    stock: 14,
    imageUrl: "https://images.unsplash.com/photo-1513558161293-cdab765edfd7",
    category: "Dining",
  },
];

async function seed(): Promise<void> {
  try {
    await connectDB();

    const result = await Product.bulkWrite(
      sampleProducts.map((product) => ({
        updateOne: {
          filter: { title: product.title },
          update: { $setOnInsert: product },
          upsert: true,
        },
      })),
    );
    const existingCount = sampleProducts.length - result.upsertedCount;

    console.log(
      `Seed complete: inserted ${result.upsertedCount} products; ${existingCount} already existed.`,
    );
  } finally {
    await mongoose.disconnect();
    console.log("Closed MongoDB connection");
  }
}

seed().catch((error: unknown) => {
  console.error("Failed to seed sample products:", error);
  process.exitCode = 1;
});
