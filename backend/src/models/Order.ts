import { model, Schema, Types } from "mongoose";

const orderItemSchema = new Schema(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    productSnapshot: {
      title: { type: String, required: true },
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
      imageUrl: { type: String, default: "" },
    },
    quantity: { type: Number, required: true, min: 1, validate: Number.isInteger },
  },
  { _id: false },
);

const orderSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User" },
    customer: {
      name: { type: String, trim: true },
      email: {
        type: String,
        trim: true,
        lowercase: true,
        match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      },
      address: { type: String, trim: true, default: "" },
    },
    items: { type: [orderItemSchema], required: true, validate: (items: unknown[]) => items.length > 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ["pending", "processing", "shipped", "delivered", "cancelled"],
      default: "pending",
      required: true,
    },
  },
  { timestamps: true },
);

orderSchema.pre("validate", function () {
  const hasUser = this.userId instanceof Types.ObjectId;
  const hasCustomer = Boolean(this.customer?.name && this.customer?.email);
  if (hasUser === hasCustomer) {
    this.invalidate("userId", "Provide either a userId or customer details");
    this.invalidate("customer", "Provide either a userId or customer details");
  }
});

export default model("Order", orderSchema);
