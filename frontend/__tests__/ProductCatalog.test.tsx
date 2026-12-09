import { fireEvent, render, screen } from "@testing-library/react";
import { CartProvider, useCart } from "@/context/CartContext";
import ProductCatalog from "@/components/ProductCatalog";
import { apiRequest } from "@/lib/api";
import type { Product } from "@/types/store";

jest.mock("@/lib/api", () => ({
  apiRequest: jest.fn(),
}));

const requestMock = apiRequest as jest.Mock;
const products: Product[] = [
  {
    _id: "product-1",
    title: "Linen Throw",
    description: "Soft woven linen",
    price: 24.5,
    stock: 3,
    imageUrl: "",
    category: "Home",
  },
];

function CatalogWithCartCount() {
  const { itemCount } = useCart();
  return (
    <>
      <ProductCatalog />
      <output>Cart count: {itemCount}</output>
    </>
  );
}

describe("product catalog", () => {
  beforeEach(() => {
    requestMock.mockResolvedValue(products);
  });

  it("renders fetched product information and adds it to the cart", async () => {
    render(
      <CartProvider>
        <CatalogWithCartCount />
      </CartProvider>,
    );

    expect(await screen.findByText("Linen Throw")).toBeInTheDocument();
    expect(screen.getByText("$24.50")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Add Linen Throw to cart" }));

    expect(await screen.findByText("Cart count: 1")).toBeInTheDocument();
    expect(requestMock).toHaveBeenCalledWith("/products", expect.any(Object));
  });

  it("shows a recoverable error when the product request fails", async () => {
    requestMock.mockRejectedValueOnce(new Error("Service unavailable"));
    render(
      <CartProvider>
        <ProductCatalog />
      </CartProvider>,
    );

    expect(await screen.findByRole("alert")).toHaveTextContent("Service unavailable");
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
  });
});
