"use client";

import Link from "next/link";
import { useCart } from "@/context/CartContext";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export default function CartPage() {
  const {
    items,
    itemCount,
    subtotal,
    incrementItem,
    decrementItem,
    removeItem,
  } = useCart();

  return (
    <main className="content-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Your selection</p>
          <h1>Your cart<span className="heading-period">.</span></h1>
        </div>
        <Link className="back-link" href="/">Continue shopping <span aria-hidden="true">↗</span></Link>
      </div>

      {items.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon" aria-hidden="true">○</div>
          <h2>Your cart is taking a little break.</h2>
          <p>Find something lovely to bring home.</p>
          <Link className="button button-dark" href="/">Browse the collection</Link>
        </div>
      ) : (
        <div className="cart-layout">
          <section className="cart-items" aria-label="Cart items">
            {items.map(({ product, quantity }) => (
              <article className="cart-row" key={product._id}>
                <div className="cart-product-image">
                  {product.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img alt="" src={product.imageUrl} />
                  ) : (
                    <span aria-hidden="true">{product.title.slice(0, 1).toUpperCase()}</span>
                  )}
                </div>
                <div className="cart-product-details">
                  <span className="cart-category">{product.category}</span>
                  <h2>{product.title}</h2>
                  <p>{currency.format(product.price)} each</p>
                  <button
                    className="remove-button"
                    onClick={() => removeItem(product._id)}
                    type="button"
                  >
                    Remove
                  </button>
                </div>
                <div className="quantity-control" aria-label={`Quantity for ${product.title}`}>
                  <button
                    aria-label={`Decrease ${product.title} quantity`}
                    disabled={quantity <= 1}
                    onClick={() => decrementItem(product._id)}
                    type="button"
                  >
                    −
                  </button>
                  <span aria-live="polite">{quantity}</span>
                  <button
                    aria-label={`Increase ${product.title} quantity`}
                    disabled={quantity >= product.stock}
                    onClick={() => incrementItem(product._id)}
                    type="button"
                  >
                    +
                  </button>
                </div>
                <strong className="cart-line-total">
                  {currency.format(product.price * quantity)}
                </strong>
              </article>
            ))}
          </section>

          <aside className="order-summary">
            <p className="eyebrow">A little recap</p>
            <h2>Order summary</h2>
            <div className="summary-line">
              <span>Subtotal · {itemCount} {itemCount === 1 ? "item" : "items"}</span>
              <strong>{currency.format(subtotal)}</strong>
            </div>
            <p className="summary-note">Shipping and taxes are calculated at checkout.</p>
            <Link className="button button-dark checkout-button" href="/checkout">
              Proceed to checkout <span aria-hidden="true">→</span>
            </Link>
            <div className="secure-note"><span aria-hidden="true">✳</span> A simple, secure checkout</div>
          </aside>
        </div>
      )}
    </main>
  );
}
