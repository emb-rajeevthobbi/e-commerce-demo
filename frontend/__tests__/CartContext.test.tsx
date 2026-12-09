import { fireEvent, render, screen } from "@testing-library/react";
import { CartProvider, useCart } from "@/context/CartContext";
import type { Product } from "@/types/store";

const product: Product = {
  _id: "product-1",
  title: "Linen Throw",
  description: "Soft woven linen",
  price: 12.5,
  stock: 2,
  imageUrl: "",
  category: "Home",
};

function CartControls() {
  const {
    addItem,
    decrementItem,
    incrementItem,
    itemCount,
    items,
    removeItem,
    subtotal,
  } = useCart();

  return (
    <div>
      <button onClick={() => addItem(product)}>Add</button>
      <button onClick={() => incrementItem(product._id)}>Increase</button>
      <button onClick={() => decrementItem(product._id)}>Decrease</button>
      <button onClick={() => removeItem(product._id)}>Remove</button>
      <output>Items: {itemCount}</output>
      <output>Subtotal: {subtotal.toFixed(2)}</output>
      <output>Quantity: {items[0]?.quantity ?? 0}</output>
    </div>
  );
}

describe("cart provider", () => {
  it("adds, updates, limits, and removes cart items while calculating totals", () => {
    render(
      <CartProvider>
        <CartControls />
      </CartProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Add" }));
    fireEvent.click(screen.getByRole("button", { name: "Increase" }));
    fireEvent.click(screen.getByRole("button", { name: "Increase" }));

    expect(screen.getByText("Items: 2")).toBeInTheDocument();
    expect(screen.getByText("Quantity: 2")).toBeInTheDocument();
    expect(screen.getByText("Subtotal: 25.00")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Decrease" }));
    expect(screen.getByText("Subtotal: 12.50")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Remove" }));
    expect(screen.getByText("Items: 0")).toBeInTheDocument();
    expect(screen.getByText("Subtotal: 0.00")).toBeInTheDocument();
  });
});
