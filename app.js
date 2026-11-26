import { formatINR, getProductById } from './catalogue.js';
import { escapeHTML, renderCartDrawerContent } from './components.js';
import {
  addToCart,
  dismissPromo,
  getCartDetails,
  getState,
  searchProducts,
  subscribe,
  toggleWishlist,
  updateCartQty,
  removeFromCart,
} from './store.js';
import {
  bindCheckoutPage,
  bindContactPage,
  bindFaqPage,
  bindProductDetailPage,
  bindShopPage,
  bindWishlistPage,
  renderAboutPage,
  renderCartPage,
  renderCategoriesPage,
  renderCheckoutPage,
  renderContactPage,
  renderFaqPage,
  renderHomePage,
  renderProductDetailPage,
  renderShopPage,
  renderWishlistPage,
  runViewCleanups,
} from './views.js';

const appRoot = document.getElementById('app-root');
const backdrop = document.getElementById('drawer-backdrop');
const cartDrawer = document.getElementById('cart-drawer');
const mobileDrawer = document.getElementById('mobile-drawer');
const searchPanel = document.getElementById('search-panel');
const searchInput = document.getElementById('header-search-input');
const searchResultsEl = document.getElementById('search-live-results');
const openSearchBtn = document.getElementById('open-search-btn');
const promoStrip = document.getElementById('promo-strip');
const toastRegion = document.getElementById('toast-region');

function showToast(message) {
  if (!toastRegion) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  toastRegion.appendChild(el);
  window.setTimeout(() => {
    el.remove();
  }, 2800);
}

function syncHeaderState() {
  const { itemCount } = getCartDetails();
  const { wishlist, promoDismissed } = getState();

  const cartNumEl = document.getElementById('header-cart-num');
  if (cartNumEl) cartNumEl.textContent = String(itemCount);

  const wishCountEl = document.getElementById('header-wishlist-count');
  if (wishCountEl) wishCountEl.textContent = String(wishlist.length);

  if (promoStrip) {
    promoStrip.hidden = Boolean(promoDismissed);
  }

  renderCartDrawerContent();
}

function closeDrawers() {
  if (cartDrawer) cartDrawer.hidden = true;
  if (mobileDrawer) mobileDrawer.hidden = true;
  if (backdrop) backdrop.hidden = true;
  document.getElementById('mobile-menu-btn')?.setAttribute('aria-expanded', 'false');
}

function openCartDrawer() {
  closeDrawers();
  renderCartDrawerContent();
  if (cartDrawer) cartDrawer.hidden = false;
  if (backdrop) backdrop.hidden = false;
}

function openMobileDrawer() {
  closeDrawers();
  if (mobileDrawer) mobileDrawer.hidden = false;
  if (backdrop) backdrop.hidden = false;
  document.getElementById('mobile-menu-btn')?.setAttribute('aria-expanded', 'true');
}

function closeSearchPanel() {
  if (searchPanel) searchPanel.hidden = true;
  openSearchBtn?.setAttribute('aria-expanded', 'false');
}

function openSearchPanel() {
  if (!searchPanel) return;
  const willOpen = searchPanel.hidden;
  searchPanel.hidden = !willOpen;
  openSearchBtn?.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
  if (willOpen) {
    searchInput?.focus();
    renderLiveSearch(searchInput?.value || '');
  }
}

function renderLiveSearch(query) {
  if (!searchResultsEl) return;
  const trimmed = query.trim();
  if (!trimmed) {
    searchResultsEl.innerHTML = '';
    return;
  }
  const matches = searchProducts(trimmed).slice(0, 6);
  if (matches.length === 0) {
    searchResultsEl.innerHTML = `<p style="margin:6px 0 0;font-size:13px;color:var(--text-muted);">No matching products found for “${escapeHTML(trimmed)}”.</p>`;
    return;
  }
  searchResultsEl.innerHTML = matches
    .map(
      (p) => `
    <a href="#/product/${escapeHTML(p.id)}" class="search-result-row" data-close-search="true">
      <img class="search-result-thumb" src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}" />
      <div class="search-result-meta">
        <div class="search-result-title">${escapeHTML(p.name)}</div>
        <div class="search-result-sub">${escapeHTML(p.packSize)} &middot; <strong class="tabular-nums">${formatINR(p.mrp)}</strong></div>
      </div>
    </a>
  `
    )
    .join('');
}

function updateActiveNav(path, query) {
  const params = new URLSearchParams(query || '');
  const filter = params.get('filter') || '';
  document.querySelectorAll('.primary-nav .nav-link').forEach((link) => {
    const key = link.getAttribute('data-nav');
    const isActive =
      (key === 'shop' && path === '/shop' && filter !== 'bestsellers') ||
      (key === 'bestsellers' && path === '/shop' && filter === 'bestsellers') ||
      (key === 'categories' && path === '/categories') ||
      (key === 'about' && path === '/about') ||
      (key === 'faq' && path === '/faq');
    link.classList.toggle('is-active', Boolean(isActive));
  });
}

function parseHash() {
  const rawHash = window.location.hash || '#/';
  const clean = rawHash.startsWith('#') ? rawHash.slice(1) : rawHash;
  const [pathPart, queryPart = ''] = clean.split('?');
  const path = pathPart || '/';
  return { path, query: queryPart };
}

function renderRoute(options = { scrollTop: true }) {
  if (!appRoot) return;
  runViewCleanups();
  closeSearchPanel();
  closeDrawers();

  const { path, query } = parseHash();
  updateActiveNav(path, query);

  if (path === '/' || path === '') {
    document.title = 'Selpak Official Store — Everyday Household & Hygiene Essentials';
    appRoot.innerHTML = renderHomePage();
  } else if (path === '/shop') {
    document.title = 'Shop Catalogue — Selpak Official Store';
    appRoot.innerHTML = renderShopPage(query);
    bindShopPage(query);
  } else if (path === '/categories') {
    document.title = 'Categories — Selpak Official Store';
    appRoot.innerHTML = renderCategoriesPage();
  } else if (path.startsWith('/product/')) {
    const productId = decodeURIComponent(path.replace('/product/', ''));
    const product = getProductById(productId);
    document.title = product ? `${product.name} — Selpak Official Store` : 'Product Not Found — Selpak';
    appRoot.innerHTML = renderProductDetailPage(productId);
    bindProductDetailPage(productId, (msg) => {
      showToast(msg);
      openCartDrawer();
    });
  } else if (path === '/wishlist') {
    document.title = 'Wishlist — Selpak Official Store';
    appRoot.innerHTML = renderWishlistPage();
    bindWishlistPage((msg) => {
      showToast(msg);
      openCartDrawer();
    });
  } else if (path === '/cart') {
    document.title = 'Shopping Cart — Selpak Official Store';
    appRoot.innerHTML = renderCartPage();
  } else if (path === '/checkout') {
    document.title = 'Simulated Checkout — Selpak Official Store';
    appRoot.innerHTML = renderCheckoutPage();
    bindCheckoutPage((msg) => showToast(msg));
  } else if (path === '/about') {
    document.title = 'About Selpak — Selpak Official Store';
    appRoot.innerHTML = renderAboutPage();
  } else if (path === '/contact') {
    document.title = 'Contact & Bulk Inquiries — Selpak Official Store';
    appRoot.innerHTML = renderContactPage(query);
    bindContactPage();
  } else if (path === '/faq') {
    document.title = 'FAQ — Selpak Official Store';
    appRoot.innerHTML = renderFaqPage();
    bindFaqPage();
  } else {
    document.title = 'Selpak Official Store';
    appRoot.innerHTML = renderHomePage();
  }

  if (options.scrollTop) {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
}

function handleGlobalClick(e) {
  const target = e.target.closest('[data-action], [data-close-drawer], [data-close-search], .mobile-nav-link');
  if (!target) return;

  if (target.hasAttribute('data-close-drawer') || target.classList.contains('mobile-nav-link')) {
    closeDrawers();
  }
  if (target.hasAttribute('data-close-search')) {
    closeSearchPanel();
  }

  const action = target.getAttribute('data-action');
  const id = target.getAttribute('data-id');
  if (!action || !id) return;

  if (action === 'add-to-cart') {
    const product = getProductById(id);
    if (addToCart(id, 1) && product) {
      showToast(`Added ${product.name} to cart.`);
      openCartDrawer();
    }
    return;
  }

  if (action === 'toggle-wishlist') {
    const added = toggleWishlist(id);
    const product = getProductById(id);
    showToast(
      added
        ? `Saved ${product ? product.name : 'item'} to wishlist.`
        : `Removed ${product ? product.name : 'item'} from wishlist.`
    );

    // Sync wishlist button state inline without losing scroll position
    document.querySelectorAll(`[data-action="toggle-wishlist"][data-id="${id}"]`).forEach((btn) => {
      if (btn.id === 'pdp-wish-btn') {
        btn.textContent = added ? 'Saved in Wishlist' : 'Save to Wishlist';
      } else {
        btn.classList.toggle('is-active', added);
        btn.setAttribute('aria-pressed', added ? 'true' : 'false');
        btn.setAttribute('aria-label', added ? 'Remove from wishlist' : 'Add to wishlist');
        const svg = btn.querySelector('svg');
        if (svg) svg.setAttribute('fill', added ? 'currentColor' : 'none');
      }
    });

    if (parseHash().path === '/wishlist') {
      renderRoute({ scrollTop: false });
    }
    return;
  }

  if (action === 'cart-inc') {
    const item = getCartDetails().items.find((i) => i.id === id);
    if (item) {
      updateCartQty(id, item.qty + 1);
      if (parseHash().path === '/cart') renderRoute({ scrollTop: false });
    }
    return;
  }

  if (action === 'cart-dec') {
    const item = getCartDetails().items.find((i) => i.id === id);
    if (item) {
      updateCartQty(id, item.qty - 1);
      if (parseHash().path === '/cart') renderRoute({ scrollTop: false });
    }
    return;
  }

  if (action === 'remove-cart') {
    removeFromCart(id);
    if (parseHash().path === '/cart') renderRoute({ scrollTop: false });
  }
}

function init() {
  syncHeaderState();
  subscribe(syncHeaderState);

  document.addEventListener('click', handleGlobalClick);

  document.getElementById('open-cart-btn')?.addEventListener('click', openCartDrawer);
  document.getElementById('close-cart-btn')?.addEventListener('click', closeDrawers);
  document.getElementById('mobile-menu-btn')?.addEventListener('click', openMobileDrawer);
  document.getElementById('close-mobile-btn')?.addEventListener('click', closeDrawers);
  backdrop?.addEventListener('click', closeDrawers);

  openSearchBtn?.addEventListener('click', openSearchPanel);
  document.getElementById('close-search-btn')?.addEventListener('click', closeSearchPanel);
  searchInput?.addEventListener('input', (e) => renderLiveSearch(e.target.value));

  document.getElementById('header-search-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = searchInput?.value.trim() || '';
    closeSearchPanel();
    window.location.hash = `#/shop?q=${encodeURIComponent(q)}`;
  });

  document.getElementById('dismiss-promo')?.addEventListener('click', dismissPromo);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeDrawers();
      closeSearchPanel();
    }
  });

  window.addEventListener('hashchange', () => renderRoute({ scrollTop: true }));
  renderRoute({ scrollTop: true });
}

init();
