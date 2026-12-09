"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { apiRequest } from "@/lib/api";
import { useCart } from "@/context/CartContext";
import type { BuyerDetails, Order } from "@/types/store";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const [buyer, setBuyer] = useState<BuyerDetails>({
    name: "",
    email: "",
    address: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState<Order | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (items.length === 0) return;
    setSubmitting(true);
    setError("");

    try {
      const createdOrder = await apiRequest<Order>("/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: buyer,
          items: items.map(({ product, quantity }) => ({
            productId: product._id,
            quantity,
          })),
        }),
      });
      setOrder(createdOrder);
      clearCart();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "We couldn't place your order. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (order) {
    return (
      <main className="content-page">
        <div className="confirmation">
          <div className="confirmation-mark" aria-hidden="true">✓</div>
          <p className="eyebrow">Nicely done</p>
          <h1>Order placed<span className="heading-period">.</span></h1>
          <p className="confirmation-copy">
            Thanks, {order.customer?.name ?? buyer.name}. Your order is in good
            hands.
          </p>
          <div className="confirmation-details">
            <span>Order reference</span>
            <strong>{order._id}</strong>
            <span>Order total</span>
            <strong>{currency.format(order.totalAmount)}</strong>
          </div>
          <Link className="button button-dark" href="/">Back to the shop</Link>
        </div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="content-page">
        <div className="empty-state">
          <p className="eyebrow">Almost there</p>
          <h1>Your cart is empty.</h1>
          <p>Add a few favorites before heading to checkout.</p>
          <Link className="button button-dark" href="/">Explore the collection</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="content-page checkout-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Just a few details</p>
          <h1>Checkout<span className="heading-period">.</span></h1>
        </div>
        <Link className="back-link" href="/cart">← Back to cart</Link>
      </div>

      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={handleSubmit}>
          <h2>Where should we reach you?</h2>
          <p className="form-intro">Share your details and we’ll take it from here.</p>
          <label>
            Full name
            <input
              autoComplete="name"
              name="name"
              onChange={(event) => setBuyer({ ...buyer, name: event.target.value })}
              required
              value={buyer.name}
            />
          </label>
          <label>
            Email address
            <input
              autoComplete="email"
              name="email"
              onChange={(event) => setBuyer({ ...buyer, email: event.target.value })}
              required
              type="email"
              value={buyer.email}
            />
          </label>
          <label>
            Delivery address <span className="optional-label">Optional</span>
            <textarea
              autoComplete="street-address"
              name="address"
              onChange={(event) => setBuyer({ ...buyer, address: event.target.value })}
              rows={3}
              value={buyer.address}
            />
          </label>

          {error && <p className="form-error" role="alert">{error}</p>}

          <button className="button button-dark submit-order" disabled={submitting} type="submit">
            {submitting ? "Placing your order…" : "Place order"}
            {!submitting && <span aria-hidden="true">→</span>}
          </button>
          <p className="checkout-footnote">Your order total is confirmed securely with the shop.</p>
        </form>

        <aside className="checkout-summary">
          <p className="eyebrow">Your order</p>
          <h2>In the bag</h2>
          <div className="checkout-lines">
            {items.map(({ product, quantity }) => (
              <div className="checkout-item" key={product._id}>
                <div>
                  <strong>{product.title}</strong>
                  <span>Qty {quantity}</span>
                </div>
                <strong>{currency.format(product.price * quantity)}</strong>
              </div>
            ))}
          </div>
          <div className="summary-line checkout-total">
            <span>Subtotal</span>
            <strong>{currency.format(subtotal)}</strong>
          </div>
          <p className="summary-note">The backend calculates and confirms the final order total.</p>
        </aside>
      </div>
    </main>
  );
}
