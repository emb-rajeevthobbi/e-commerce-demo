import { model, Schema } from "mongoose";

const productSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    price: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: (value: number) => {
          const cents = Math.round(value * 100);
          return Number.isSafeInteger(cents) && Math.abs(value * 100 - cents) < 1e-7;
        },
        message: "Price must have at most two decimal places",
      },
    },
    stock: { type: Number, required: true, min: 0, validate: Number.isInteger },
    imageUrl: { type: String, trim: true, default: "" },
    category: { type: String, required: true, trim: true },
  },
  { timestamps: true },
);

export default model("Product", productSchema);
