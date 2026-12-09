import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useEffect } from "react";
import { CartProvider, useCart } from "@/context/CartContext";
import CheckoutPage from "@/app/checkout/page";
import { apiRequest } from "@/lib/api";
import type { Order, Product } from "@/types/store";

jest.mock("@/lib/api", () => ({
  apiRequest: jest.fn(),
}));

const requestMock = apiRequest as jest.Mock;
const product: Product = {
  _id: "product-1",
  title: "Linen Throw",
  description: "Soft woven linen",
  price: 24.5,
  stock: 4,
  imageUrl: "",
  category: "Home",
};

const order: Order = {
  _id: "order-1",
  customer: { name: "Ada Lovelace", email: "ada@example.com", address: "1 Main St" },
  items: [],
  totalAmount: 24.5,
  status: "pending",
};

function CheckoutWithCart() {
  const { addItem, itemCount } = useCart();
  useEffect(() => addItem(product), [addItem]);
  return (
    <>
      <CheckoutPage />
      <output>Cart count: {itemCount}</output>
    </>
  );
}

describe("checkout", () => {
  beforeEach(() => {
    requestMock.mockResolvedValue(order);
  });

  it("submits buyer details, confirms the order, and clears the cart", async () => {
    render(
      <CartProvider>
        <CheckoutWithCart />
      </CartProvider>,
    );

    await screen.findByRole("heading", { name: /Checkout/ });
    fireEvent.change(screen.getByLabelText("Full name"), {
      target: { value: "Ada Lovelace" },
    });
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "ada@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/Delivery address/), {
      target: { value: "1 Main St" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Place order" }));

    await screen.findByRole("heading", { name: /Order placed/ });
    expect(screen.getByText("Cart count: 0")).toBeInTheDocument();
    expect(requestMock).toHaveBeenCalledWith(
      "/orders",
      expect.objectContaining({
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: {
            name: "Ada Lovelace",
            email: "ada@example.com",
            address: "1 Main St",
          },
          items: [{ productId: product._id, quantity: 1 }],
        }),
      }),
    );
    expect(screen.getByText("order-1")).toBeInTheDocument();
    expect(screen.getByText("$24.50")).toBeInTheDocument();
  });

  it("keeps the checkout open and displays backend errors", async () => {
    requestMock.mockRejectedValueOnce(new Error("Insufficient stock"));
    render(
      <CartProvider>
        <CheckoutWithCart />
      </CartProvider>,
    );

    await screen.findByRole("heading", { name: /Checkout/ });
    fireEvent.change(screen.getByLabelText("Full name"), {
      target: { value: "Ada Lovelace" },
    });
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "ada@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Place order" }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("Insufficient stock");
    });
    expect(screen.getByRole("heading", { name: /Checkout/ })).toBeInTheDocument();
    expect(screen.getByText("Cart count: 1")).toBeInTheDocument();
  });
});
