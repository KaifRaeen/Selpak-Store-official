import {
  CATEGORIES,
  PRODUCTS,
  STORE_CONFIG,
  formatINR,
  getCategoryById,
  getProductById,
} from './catalogue.js';
import { getCartDetails, getRecentlyViewedProducts, isInWishlist } from './store.js';

export function escapeHTML(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderProductCard(product) {
  const category = getCategoryById(product.category);
  const wished = isInWishlist(product.id);
  return `
    <article class="product-card" data-product-id="${escapeHTML(product.id)}">
      <div class="product-stage">
        <a href="#/product/${escapeHTML(product.id)}" aria-label="View ${escapeHTML(product.name)}">
          <img
            src="${escapeHTML(product.image)}"
            alt="${escapeHTML(product.name)}"
            loading="lazy"
            referrerpolicy="no-referrer"
          />
        </a>
        <button
          type="button"
          class="product-wishlist-btn ${wished ? 'is-active' : ''}"
          data-action="toggle-wishlist"
          data-id="${escapeHTML(product.id)}"
          aria-label="${wished ? 'Remove from wishlist' : 'Add to wishlist'}"
          aria-pressed="${wished ? 'true' : 'false'}"
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="${wished ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
          </svg>
        </button>
      </div>
      <div class="product-body">
        <div class="product-kicker">
          ${escapeHTML(category ? category.shortName : product.category)} &middot; ${escapeHTML(product.ply)}${
            product.tag ? ` &middot; ${escapeHTML(product.tag)}` : ''
          }
        </div>
        <h3 class="product-title">
          <a href="#/product/${escapeHTML(product.id)}">${escapeHTML(product.name)}</a>
        </h3>
        <div class="product-specs-line">
          ${escapeHTML(product.packSize)} &middot; Case of ${escapeHTML(product.caseQty)}
        </div>
        <div class="product-footer">
          <div class="product-price-wrap">
            <span class="product-price">${formatINR(product.mrp)}</span>
            <span class="product-mrp-note">MRP · EAN ${escapeHTML(product.barcode)}</span>
          </div>
          <button
            type="button"
            class="btn btn-primary btn-sm"
            data-action="add-to-cart"
            data-id="${escapeHTML(product.id)}"
          >
            Add to Cart
          </button>
        </div>
      </div>
    </article>
  `;
}

export function renderProfessionalCard(item) {
  return `
    <article class="product-card">
      <div class="product-stage">
        <img
          src="${escapeHTML(item.image)}"
          alt="${escapeHTML(item.name)}"
          loading="lazy"
          referrerpolicy="no-referrer"
        />
      </div>
      <div class="product-body">
        <div class="product-kicker">Selpak Professional &middot; ${escapeHTML(item.subCategory)}</div>
        <h3 class="product-title">${escapeHTML(item.name)}</h3>
        <div class="product-specs-line">${escapeHTML(item.specs)}</div>
        <div class="product-footer">
          <div class="product-price-wrap">
            <span class="product-price" style="font-size:14px;">Bulk / Quote</span>
            <span class="product-mrp-note">${
              item.barcode ? `EAN ${escapeHTML(item.barcode)}` : 'Commercial Spec · No Retail MRP'
            }</span>
          </div>
          <a href="#/contact?inquiry=${encodeURIComponent(item.name)}" class="btn btn-secondary btn-sm">
            Inquire
          </a>
        </div>
      </div>
    </article>
  `;
}

export function renderEmptyCartRecovery(compact = false) {
  const recoveryProducts = STORE_CONFIG.emptyCartRecoveryIds
    .map((id) => getProductById(id))
    .filter(Boolean);

  return `
    <div class="empty-recovery-box">
      <h2>Your shopping cart is empty</h2>
      <p style="color:var(--text-secondary);max-width:52ch;margin:8px auto 20px;">
        Stock up on everyday Selpak bath rolls, oil-absorbing kitchen towels, and soft facial tissue boxes. Orders of ₹999+ ship free.
      </p>
      <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">
        <a href="#/shop" class="btn btn-primary">Shop Full Catalogue</a>
        <a href="#/shop?filter=bestsellers" class="btn btn-secondary">Browse Best Sellers</a>
      </div>
    </div>
    <div>
      <div class="section-header" style="margin-bottom:18px;">
        <div>
          <span class="section-kicker">Quick Recovery Picks</span>
          <h3 style="font-size:20px;">Popular Household Essentials</h3>
        </div>
      </div>
      <div class="${compact ? 'cart-list' : 'product-grid'}">
        ${recoveryProducts
          .map((p) =>
            compact
              ? `
            <div class="cart-item-row drawer-recovery-row">
              <img class="cart-item-img drawer-recovery-img" src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}" />
              <div class="drawer-recovery-meta">
                <div style="font-size:14px;font-weight:700;line-height:1.3;"><a href="#/product/${escapeHTML(p.id)}" data-close-drawer="cart">${escapeHTML(p.name)}</a></div>
                <div style="font-size:12px;color:var(--text-muted);">${escapeHTML(p.packSize)} &middot; ${formatINR(p.mrp)}</div>
              </div>
              <button type="button" class="btn btn-primary btn-sm" data-action="add-to-cart" data-id="${escapeHTML(p.id)}">Add</button>
            </div>
          `
              : renderProductCard(p)
          )
          .join('')}
      </div>
    </div>
  `;
}

export function renderRecentlyViewedSection(excludeId = null) {
  const recent = getRecentlyViewedProducts(excludeId);
  if (recent.length === 0) return '';
  return `
    <section class="section">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="section-kicker">Your Browsing History</span>
            <h2 class="section-title">Recently Viewed</h2>
          </div>
          <a href="#/shop" class="text-link">Explore all products &rarr;</a>
        </div>
        <div class="product-grid">
          ${recent.slice(0, 4).map(renderProductCard).join('')}
        </div>
      </div>
    </section>
  `;
}

export function renderCartDrawerContent() {
  const { items, subtotal, freeShippingRemaining, qualifiesFreeShipping } = getCartDetails();
  const bodyEl = document.getElementById('cart-drawer-body');
  const footerEl = document.getElementById('cart-drawer-footer');
  if (!bodyEl || !footerEl) return;

  if (items.length === 0) {
    bodyEl.innerHTML = renderEmptyCartRecovery(true);
    footerEl.innerHTML = `
      <a href="#/shop" class="btn btn-primary btn-full" data-close-drawer="cart">Start Shopping</a>
    `;
    return;
  }

  const progressPct = Math.min(100, Math.round((subtotal / STORE_CONFIG.freeShippingThreshold) * 100));

  bodyEl.innerHTML = `
    <div class="shipping-meter">
      ${
        qualifiesFreeShipping
          ? `<span style="color:var(--success);font-weight:600;">Unlocked: Complimentary standard doorstep delivery</span>`
          : `Add <strong>${formatINR(freeShippingRemaining)}</strong> more for free standard delivery (₹999+)`
      }
      <div class="shipping-bar-track">
        <div class="shipping-bar-fill" style="width:${progressPct}%;"></div>
      </div>
    </div>
    <div class="cart-list">
      ${items
        .map(
          (item) => `
        <div class="cart-item-row" style="grid-template-columns:64px 1fr;">
          <img class="cart-item-img" style="width:64px;height:52px;" src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}" />
          <div>
            <div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start;">
              <a href="#/product/${escapeHTML(item.id)}" style="font-size:14px;font-weight:700;line-height:1.3;" data-close-drawer="cart">${escapeHTML(item.name)}</a>
              <button type="button" class="btn btn-ghost btn-sm" style="min-height:28px;padding:2px 8px;" data-action="remove-cart" data-id="${escapeHTML(item.id)}" aria-label="Remove ${escapeHTML(item.name)}">&times;</button>
            </div>
            <div style="font-size:12px;color:var(--text-muted);margin:2px 0 8px;">${escapeHTML(item.packSize)} &middot; ${formatINR(item.mrp)} each</div>
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <div class="qty-stepper" style="height:34px;">
                <button type="button" class="qty-btn" style="width:30px;font-size:15px;" data-action="cart-dec" data-id="${escapeHTML(item.id)}" aria-label="Decrease quantity">&minus;</button>
                <span class="qty-val tabular-nums" style="min-width:28px;font-size:13px;">${item.qty}</span>
                <button type="button" class="qty-btn" style="width:30px;font-size:15px;" data-action="cart-inc" data-id="${escapeHTML(item.id)}" aria-label="Increase quantity">+</button>
              </div>
              <strong class="tabular-nums">${formatINR(item.lineTotal)}</strong>
            </div>
          </div>
        </div>
      `
        )
        .join('')}
    </div>
  `;

  footerEl.innerHTML = `
    <div class="summary-line">
      <span>Subtotal</span>
      <strong class="tabular-nums">${formatINR(subtotal)}</strong>
    </div>
    <p style="margin:2px 0 14px;font-size:12px;color:var(--text-muted);">
      All prices reflect official 2026 Catalogue MRP. Simulated checkout available.
    </p>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
      <a href="#/cart" class="btn btn-secondary" data-close-drawer="cart">View Cart</a>
      <a href="#/checkout" class="btn btn-primary" data-close-drawer="cart">Checkout</a>
    </div>
  `;
}

export function getShopCategoryTabs() {
  return [
    { id: 'all', name: `All Retail (${PRODUCTS.length})` },
    ...CATEGORIES.map((c) => ({
      id: c.id,
      name: `${c.shortName} (${PRODUCTS.filter((p) => p.category === c.id).length})`,
    })),
    { id: 'professional', name: 'Selpak Professional (16)' },
  ];
}
