"use client";

import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import { useCart } from "@/context/CartContext";
import type { Product } from "@/types/store";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export default function ProductCatalog() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const { addItem, items } = useCart();

  const loadProducts = useCallback(async (signal: AbortSignal) => {
    setLoading(true);
    setError("");
    try {
      const result = await apiRequest<Product[]>("/products", { signal });
      setProducts(result);
    } catch (requestError) {
      if (requestError instanceof Error && requestError.name === "AbortError") {
        return;
      }
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to load products",
      );
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadProducts(controller.signal);
    return () => controller.abort();
  }, [loadProducts, reloadKey]);

  return (
    <div className="store-page">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Thoughtful finds, everyday</p>
          <h1>Make room for<br />the good stuff.</h1>
          <p className="hero-description">
            A considered collection of useful things, made to fit beautifully
            into your life.
          </p>
          <a className="button button-dark hero-button" href="#products">
            Explore the collection <span aria-hidden="true">↓</span>
          </a>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="hero-sun" />
          <div className="hero-shape hero-shape-one" />
          <div className="hero-shape hero-shape-two" />
          <div className="hero-shape hero-shape-three" />
          <span className="hero-caption">Objects for living well</span>
        </div>
      </section>

      <section className="catalog-section" id="products">
        <div className="section-heading">
          <div>
            <p className="eyebrow">The collection</p>
            <h2>Find your new favorite.</h2>
          </div>
          {!loading && !error && (
            <span className="product-total">
              {products.length} {products.length === 1 ? "piece" : "pieces"}
            </span>
          )}
        </div>

        {loading && (
          <div className="notice" role="status">Finding the good stuff…</div>
        )}

        {error && (
          <div className="notice notice-error" role="alert">
            <p>{error}</p>
            <button
              className="text-button"
              onClick={() => setReloadKey((key) => key + 1)}
              type="button"
            >
              Try again
            </button>
          </div>
        )}

        {!loading && !error && products.length === 0 && (
          <div className="notice">
            No products yet. Check back soon for the first collection.
          </div>
        )}

        {!loading && !error && products.length > 0 && (
          <div className="product-grid">
            {products.map((product) => {
              const quantityInCart =
                items.find((item) => item.product._id === product._id)
                  ?.quantity ?? 0;
              const soldOut = product.stock < 1;
              const atStockLimit = quantityInCart >= product.stock;
              return (
                <article className="product-card" key={product._id}>
                  <div className="product-image-wrap">
                    {product.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        alt={product.title}
                        className="product-image"
                        src={product.imageUrl}
                      />
                    ) : (
                      <div className="image-placeholder" aria-hidden="true">
                        <span>{product.title.slice(0, 1).toUpperCase()}</span>
                      </div>
                    )}
                    <span className="category-tag">{product.category}</span>
                  </div>
                  <div className="product-info">
                    <div className="product-copy">
                      <h3>{product.title}</h3>
                      <p>{product.description}</p>
                    </div>
                    <div className="product-purchase">
                      <strong>{currency.format(product.price)}</strong>
                      <button
                        aria-label={`Add ${product.title} to cart`}
                        className="add-button"
                        disabled={soldOut || atStockLimit}
                        onClick={() => addItem(product)}
                        type="button"
                      >
                        {soldOut
                          ? "Sold out"
                          : atStockLimit
                            ? "In cart"
                            : "Add to cart"}
                        {!soldOut && !atStockLimit && <span aria-hidden="true">+</span>}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
