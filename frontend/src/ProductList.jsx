// ProductList.jsx
import React from "react";

export default function ProductList({ products = [], recommendedIds = [], onTogglePick = () => {} }) {
  return (
    <div className="product-grid">
      {products.map(product => {
        const picked = recommendedIds.includes(product.id);
        return (
          <article
            key={product.id}
            className={`product-card ${picked ? "picked" : ""}`}
            onClick={() => onTogglePick(product.id)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === "Enter") onTogglePick(product.id); }}
            aria-pressed={picked}
          >
            <div className="card-header">
              <h3 className="card-title">{product.title}</h3>
              {picked && <span className="picked-chip">Picked</span>}
            </div>

            <div className="card-body">
              <p><strong>Price:</strong> ${product.price}</p>
              <p><strong>Category:</strong> {product.category}</p>
              <p><strong>Brand:</strong> {product.brand}</p>
              <p><strong>Features:</strong> {product.features?.join?.(", ") ?? product.features}</p>
            </div>
          </article>
        );
      })}
    </div>
  );
}
