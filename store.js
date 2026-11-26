import { PRODUCTS, STORE_CONFIG, getProductById } from './catalogue.js';

const STORAGE_KEYS = {
  cart: 'selpak_cart_v1',
  wishlist: 'selpak_wishlist_v1',
  recent: 'selpak_recent_v1',
  orders: 'selpak_orders_v1',
  promoDismissed: 'selpak_promo_dismissed_v1',
};

function readJSON(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted sandboxes
  }
}

const listeners = new Set();

const state = {
  cart: readJSON(STORAGE_KEYS.cart, []),
  wishlist: readJSON(STORAGE_KEYS.wishlist, []),
  recentlyViewed: readJSON(STORAGE_KEYS.recent, []),
  orders: readJSON(STORAGE_KEYS.orders, []),
  promoDismissed: readJSON(STORAGE_KEYS.promoDismissed, false),
};

function notify() {
  listeners.forEach((fn) => fn(state));
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getState() {
  return state;
}

export function dismissPromo() {
  state.promoDismissed = true;
  writeJSON(STORAGE_KEYS.promoDismissed, true);
  notify();
}

export function addToCart(productId, qty = 1) {
  const product = getProductById(productId);
  if (!product) return false;
  const amount = Math.max(1, Number(qty) || 1);
  const existing = state.cart.find((item) => item.id === productId);
  if (existing) {
    existing.qty += amount;
  } else {
    state.cart.push({ id: productId, qty: amount });
  }
  writeJSON(STORAGE_KEYS.cart, state.cart);
  notify();
  return true;
}

export function addManyToCart(productIds) {
  let count = 0;
  productIds.forEach((id) => {
    if (getProductById(id)) {
      const existing = state.cart.find((item) => item.id === id);
      if (existing) {
        existing.qty += 1;
      } else {
        state.cart.push({ id, qty: 1 });
      }
      count += 1;
    }
  });
  if (count > 0) {
    writeJSON(STORAGE_KEYS.cart, state.cart);
    notify();
  }
  return count;
}

export function updateCartQty(productId, nextQty) {
  const qty = Number(nextQty);
  if (qty <= 0) {
    removeFromCart(productId);
    return;
  }
  const item = state.cart.find((i) => i.id === productId);
  if (item) {
    item.qty = qty;
    writeJSON(STORAGE_KEYS.cart, state.cart);
    notify();
  }
}

export function removeFromCart(productId) {
  state.cart = state.cart.filter((i) => i.id !== productId);
  writeJSON(STORAGE_KEYS.cart, state.cart);
  notify();
}

export function clearCart() {
  state.cart = [];
  writeJSON(STORAGE_KEYS.cart, state.cart);
  notify();
}

export function getCartDetails() {
  const items = state.cart
    .map((entry) => {
      const product = getProductById(entry.id);
      if (!product) return null;
      return {
        ...product,
        qty: entry.qty,
        lineTotal: product.mrp * entry.qty,
      };
    })
    .filter(Boolean);

  const itemCount = items.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const freeShippingRemaining = Math.max(0, STORE_CONFIG.freeShippingThreshold - subtotal);
  const qualifiesFreeShipping = subtotal >= STORE_CONFIG.freeShippingThreshold;
  const standardShipping = subtotal === 0 || qualifiesFreeShipping ? 0 : STORE_CONFIG.standardShippingFee;

  return {
    items,
    itemCount,
    subtotal,
    freeShippingRemaining,
    qualifiesFreeShipping,
    standardShipping,
  };
}

export function toggleWishlist(productId) {
  if (!getProductById(productId)) return false;
  const exists = state.wishlist.includes(productId);
  if (exists) {
    state.wishlist = state.wishlist.filter((id) => id !== productId);
  } else {
    state.wishlist = [productId, ...state.wishlist];
  }
  writeJSON(STORAGE_KEYS.wishlist, state.wishlist);
  notify();
  return !exists;
}

export function isInWishlist(productId) {
  return state.wishlist.includes(productId);
}

export function getWishlistProducts() {
  return state.wishlist.map((id) => getProductById(id)).filter(Boolean);
}

export function recordRecentlyViewed(productId) {
  if (!getProductById(productId)) return;
  const next = [productId, ...state.recentlyViewed.filter((id) => id !== productId)].slice(0, 8);
  state.recentlyViewed = next;
  writeJSON(STORAGE_KEYS.recent, next);
}

export function getRecentlyViewedProducts(excludeId = null) {
  return state.recentlyViewed
    .filter((id) => id !== excludeId)
    .map((id) => getProductById(id))
    .filter(Boolean);
}

export function placeSimulatedOrder(orderPayload) {
  const orderNumber = `SPK-${Math.floor(100000 + Math.random() * 900000)}`;
  const order = {
    orderNumber,
    createdAt: new Date().toLocaleString('en-IN'),
    simulated: true,
    ...orderPayload,
  };
  state.orders = [order, ...state.orders].slice(0, 10);
  writeJSON(STORAGE_KEYS.orders, state.orders);
  clearCart();
  return order;
}

export function searchProducts(query) {
  const q = (query || '').trim().toLowerCase();
  if (!q) return PRODUCTS;
  return PRODUCTS.filter((p) => {
    return (
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.subLine.toLowerCase().includes(q) ||
      p.packSize.toLowerCase().includes(q) ||
      p.ply.toLowerCase().includes(q) ||
      p.barcode.includes(q)
    );
  });
}
