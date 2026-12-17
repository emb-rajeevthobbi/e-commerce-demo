import request from "supertest";
import app from "../src/app.js";
import Order from "../src/models/Order.js";
import Product from "../src/models/Product.js";
import User from "../src/models/User.js";

jest.mock("../src/models/Order.js", () => ({
  __esModule: true,
  default: {
    create: jest.fn(),
    find: jest.fn(),
    findById: jest.fn(),
  },
}));

jest.mock("../src/models/Product.js", () => ({
  __esModule: true,
  default: {
    create: jest.fn(),
    find: jest.fn(),
    findById: jest.fn(),
    updateOne: jest.fn(),
  },
}));

jest.mock("../src/models/User.js", () => ({
  __esModule: true,
  default: {
    create: jest.fn(),
    findById: jest.fn(),
  },
}));

const orderModel = Order as unknown as Record<string, jest.Mock>;
const productModel = Product as unknown as Record<string, jest.Mock>;
const userModel = User as unknown as Record<string, jest.Mock>;

const product = {
  _id: "65f000000000000000000001",
  id: "65f000000000000000000001",
  title: "Linen Throw",
  description: "Soft woven linen",
  price: 24.5,
  stock: 5,
  imageUrl: "",
  category: "Home",
};

const order = {
  _id: "65f000000000000000000003",
  customer: { name: "Ada", email: "ada@example.com", address: "" },
  items: [],
  totalAmount: 24.5,
  status: "pending",
};

describe("product routes", () => {
  it("lists products", async () => {
    productModel.find.mockReturnValue({
      sort: jest.fn().mockResolvedValue([product]),
    });

    const response = await request(app).get("/api/products");

    expect(response.status).toBe(200);
    expect(response.body).toEqual([product]);
    expect(productModel.find).toHaveBeenCalledWith();
  });

  it("filters products by case-insensitive exact category", async () => {
    productModel.find.mockReturnValue({
      sort: jest.fn().mockResolvedValue([product]),
    });

    const response = await request(app).get("/api/products?category=HOME");

    expect(response.status).toBe(200);
    expect(response.body).toEqual([product]);
    expect(productModel.find).toHaveBeenCalledWith({
      category: { $regex: "^HOME$", $options: "i" },
    });
  });

  it("searches product titles and descriptions by keyword", async () => {
    productModel.find.mockReturnValue({
      sort: jest.fn().mockResolvedValue([product]),
    });

    const response = await request(app).get("/api/products?q=linen");

    expect(response.status).toBe(200);
    expect(response.body).toEqual([product]);
    expect(productModel.find).toHaveBeenCalledWith({
      $or: [
        { title: { $regex: "linen", $options: "i" } },
        { description: { $regex: "linen", $options: "i" } },
      ],
    });
  });

  it("filters products by case-insensitive category and title or description keyword", async () => {
    productModel.find.mockReturnValue({
      sort: jest.fn().mockResolvedValue([product]),
    });

    const response = await request(app).get("/api/products?category=HOME&q=linen");

    expect(response.status).toBe(200);
    expect(productModel.find).toHaveBeenCalledWith({
      category: { $regex: "^HOME$", $options: "i" },
      $or: [
        { title: { $regex: "linen", $options: "i" } },
        { description: { $regex: "linen", $options: "i" } },
      ],
    });
  });

  it("escapes regex characters in keyword searches", async () => {
    productModel.find.mockReturnValue({
      sort: jest.fn().mockResolvedValue([]),
    });

    const response = await request(app).get("/api/products?q=%5Ba-z");

    expect(response.status).toBe(200);
    expect(productModel.find).toHaveBeenCalledWith({
      $or: [
        { title: { $regex: "\\[a-z", $options: "i" } },
        { description: { $regex: "\\[a-z", $options: "i" } },
      ],
    });
  });

  it("rejects repeated filter parameters", async () => {
    const response = await request(app).get("/api/products?category=Home&category=Books");
    const repeatedKeyword = await request(app).get("/api/products?q=linen&q=wireless");

    expect(response.status).toBe(400);
    expect(repeatedKeyword.status).toBe(400);
    expect(productModel.find).not.toHaveBeenCalled();
  });

  it("gets one product and rejects invalid ObjectIds", async () => {
    productModel.findById.mockResolvedValue(product);

    const found = await request(app).get(`/api/products/${product._id}`);
    const invalid = await request(app).get("/api/products/not-an-id");

    expect(found.status).toBe(200);
    expect(found.body.title).toBe("Linen Throw");
    expect(invalid.status).toBe(400);
    expect(productModel.findById).toHaveBeenCalledTimes(1);
  });

  it("creates a product and validates required values", async () => {
    productModel.create.mockResolvedValue(product);

    const created = await request(app)
      .post("/api/products")
      .send({
        title: product.title,
        description: product.description,
        price: product.price,
        stock: product.stock,
        category: product.category,
      });
    const invalid = await request(app).post("/api/products").send({ title: "Missing fields" });

    expect(created.status).toBe(201);
    expect(created.body._id).toBe(product._id);
    expect(invalid.status).toBe(400);
    expect(productModel.create).toHaveBeenCalledTimes(1);
  });
});

describe("user routes", () => {
  it("registers customers and gets them by id", async () => {
    const user = {
      _id: "65f000000000000000000002",
      name: "Ada",
      email: "ada@example.com",
      role: "customer",
      address: "",
    };
    userModel.create.mockResolvedValue(user);
    userModel.findById.mockResolvedValue(user);

    const created = await request(app)
      .post("/api/users")
      .send({ name: "Ada", email: "ADA@example.com" });
    const found = await request(app).get(`/api/users/${user._id}`);
    const invalid = await request(app)
      .post("/api/users")
      .send({ name: "Ada", email: "not-an-email" });

    expect(created.status).toBe(201);
    expect(userModel.create).toHaveBeenCalledWith(
      expect.objectContaining({ email: "ada@example.com", role: "customer" }),
    );
    expect(found.status).toBe(200);
    expect(invalid.status).toBe(400);
  });
});

describe("order routes", () => {
  it("lists and retrieves orders", async () => {
    orderModel.find.mockReturnValue({
      sort: jest.fn().mockResolvedValue([order]),
    });
    orderModel.findById.mockResolvedValue(order);

    const list = await request(app).get("/api/orders");
    const found = await request(app).get(`/api/orders/${order._id}`);

    expect(list.status).toBe(200);
    expect(list.body).toEqual([order]);
    expect(found.status).toBe(200);
    expect(found.body._id).toBe(order._id);
  });

  it("creates orders using server prices and reserves stock", async () => {
    productModel.find.mockResolvedValue([product]);
    productModel.updateOne.mockResolvedValue({ modifiedCount: 1 });
    orderModel.create.mockResolvedValue(order);

    const response = await request(app)
      .post("/api/orders")
      .send({
        customer: { name: "Ada", email: "ada@example.com" },
        items: [{ productId: product._id, quantity: 2 }],
        totalAmount: 0.01,
      });

    expect(response.status).toBe(201);
    expect(productModel.updateOne).toHaveBeenCalledWith(
      { _id: product._id, stock: { $gte: 2 } },
      { $inc: { stock: -2 } },
    );
    expect(orderModel.create).toHaveBeenCalledWith(
      expect.objectContaining({
        totalAmount: 49,
        items: [
          expect.objectContaining({
            productSnapshot: expect.objectContaining({ price: product.price }),
            quantity: 2,
          }),
        ],
      }),
    );
  });

  it("rejects non-positive quantities and restores reservations after a later item fails", async () => {
    const invalidQuantity = await request(app)
      .post("/api/orders")
      .send({
        customer: { name: "Ada", email: "ada@example.com" },
        items: [{ productId: product._id, quantity: 0 }],
      });
    const secondProduct = {
      ...product,
      _id: "65f000000000000000000004",
      id: "65f000000000000000000004",
      title: "Ceramic Bowl",
    };
    productModel.find.mockResolvedValue([product, secondProduct]);
    productModel.updateOne
      .mockResolvedValueOnce({ modifiedCount: 1 })
      .mockResolvedValueOnce({ modifiedCount: 0 })
      .mockResolvedValueOnce({ modifiedCount: 1 });
    const insufficientStock = await request(app)
      .post("/api/orders")
      .send({
        customer: { name: "Ada", email: "ada@example.com" },
        items: [
          { productId: product._id, quantity: 2 },
          { productId: secondProduct._id, quantity: 2 },
        ],
      });

    expect(invalidQuantity.status).toBe(400);
    expect(insufficientStock.status).toBe(400);
    expect(productModel.updateOne).toHaveBeenNthCalledWith(
      3,
      { _id: product._id },
      { $inc: { stock: 2 } },
    );
    expect(orderModel.create).not.toHaveBeenCalled();
  });
});

describe("error handling", () => {
  it("returns 404 for unknown routes and 400 for malformed JSON", async () => {
    const notFound = await request(app).get("/api/not-a-route");
    const malformed = await request(app)
      .post("/api/products")
      .set("Content-Type", "application/json")
      .send("{");

    expect(notFound.status).toBe(404);
    expect(malformed.status).toBe(400);
    expect(malformed.body.error).toMatch(/malformed json/i);
  });

  it("does not return stack traces for production errors", async () => {
    const previousEnvironment = process.env.NODE_ENV;
    const logError = jest.spyOn(console, "error").mockImplementation(() => undefined);
    process.env.NODE_ENV = "production";
    productModel.find.mockImplementation(() => {
      throw new Error("database failure");
    });

    const response = await request(app).get("/api/products");

    expect(response.status).toBe(500);
    expect(response.body).toEqual({ error: "Internal server error" });
    expect(JSON.stringify(response.body)).not.toContain("database failure");
    logError.mockRestore();
    if (previousEnvironment === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previousEnvironment;
  });
});
