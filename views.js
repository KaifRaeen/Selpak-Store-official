import {
  BRAND_BENEFITS,
  CATEGORIES,
  DEMO_REVIEWS,
  FAQS,
  PRODUCTS,
  PROFESSIONAL_PRODUCTS,
  STORE_CONFIG,
  formatINR,
  getCategoryById,
  getProductById,
} from './catalogue.js';
import {
  escapeHTML,
  getShopCategoryTabs,
  renderEmptyCartRecovery,
  renderProductCard,
  renderProfessionalCard,
  renderRecentlyViewedSection,
} from './components.js';
import {
  addManyToCart,
  addToCart,
  getCartDetails,
  getState,
  getWishlistProducts,
  isInWishlist,
  placeSimulatedOrder,
  recordRecentlyViewed,
  searchProducts,
  toggleWishlist,
} from './store.js';

let cleanupCallbacks = [];

export function runViewCleanups() {
  cleanupCallbacks.forEach((fn) => {
    try {
      fn();
    } catch {
      // ignore
    }
  });
  cleanupCallbacks = [];
}

function registerCleanup(fn) {
  cleanupCallbacks.push(fn);
}

/* ==================== 1. HOME PAGE ==================== */
export function renderHomePage() {
  const featuredProducts = STORE_CONFIG.featuredIds.map((id) => getProductById(id)).filter(Boolean);
  const bestSellers =
    Array.isArray(STORE_CONFIG.bestSellerIds) && STORE_CONFIG.bestSellerIds.length > 0
      ? STORE_CONFIG.bestSellerIds.map((id) => getProductById(id)).filter(Boolean)
      : [];

  const promoProducts = ['tp-7plus2-rolls', 'tp-14plus4-rolls', 'tp-32plus8-rolls', 'kt-3plus1-promo']
    .map((id) => getProductById(id))
    .filter(Boolean);

  return `
    <!-- Hero Section -->
    <section class="hero-section">
      <div class="container hero-grid">
        <div>
          <p class="hero-kicker">Selpak Official 2026 Catalogue Storefront</p>
          <h1 class="hero-title">Softness and strength for every room in your home.</h1>
          <p class="hero-lead">
            Explore the complete 2026 Selpak household range — 3-Ply &amp; 4-Ply toilet rolls, Calorie Absorb kitchen towels, facial tissues, cotton pocket hankies, wet wipes, and table napkins at transparent MRP pricing.
          </p>
          <div class="hero-cta-row">
            <a href="#/shop" class="btn btn-primary btn-lg">Shop Now</a>
            <a href="#/categories" class="btn btn-secondary btn-lg">Browse Categories</a>
          </div>
          <div class="hero-facts">
            <div>
              <div class="hero-fact-val tabular-nums">${PRODUCTS.length} Retail SKUs</div>
              <div class="hero-fact-label">Verified 2026 Catalogue MRP</div>
            </div>
            <div>
              <div class="hero-fact-val tabular-nums">₹100 – ₹2,650</div>
              <div class="hero-fact-label">Single packs to 40-roll bulk</div>
            </div>
            <div>
              <div class="hero-fact-val">Free over ₹999</div>
              <div class="hero-fact-label">Complimentary standard shipping</div>
            </div>
          </div>
        </div>

        <div class="hero-visual">
          <a href="#/product/tp-14plus4-rolls" class="hero-showcase-main">
            <div>
              <div style="font-size:12px;font-weight:600;color:var(--bg-blue);margin-bottom:4px;">Promo Value Pack &middot; 4 Rolls Free</div>
              <div style="font-family:var(--font-display);font-size:19px;font-weight:800;line-height:1.25;">Selpak Toilet Roll 14+4 Pack</div>
              <div style="font-size:13px;color:var(--text-secondary);margin:6px 0 10px;">18 total 3-Ply Super Soft rolls</div>
              <div style="font-family:var(--font-display);font-size:20px;font-weight:800;color:var(--bg-blue);">₹1,250 MRP</div>
            </div>
            <img src="/assets/products/tp-14plus4-rolls.png" alt="Selpak Toilet Roll 14+4 Promo Pack" />
          </a>

          <a href="#/product/kt-3-calorie" class="hero-showcase-card">
            <img src="/assets/products/kt-3-calorie.png" alt="Selpak Calorie Absorb Kitchen Towel" />
            <div class="hero-card-name">Calorie Absorb Kitchen Roll</div>
            <div class="hero-card-price tabular-nums">₹450 &middot; 3 Rolls</div>
          </a>

          <a href="#/product/wipes-organic-100" class="hero-showcase-card">
            <img src="/assets/products/wipes-organic-100.png" alt="Selpak Organic Cotton Extract Wet Wipes" />
            <div class="hero-card-name">Organic Cotton Wipes 100s</div>
            <div class="hero-card-price tabular-nums">₹320 &middot; Perfume Free</div>
          </a>
        </div>
      </div>
    </section>

    <!-- Categories Section -->
    <section class="section">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="section-kicker">Shop by Department</span>
            <h2 class="section-title">Household &amp; Personal Care Categories</h2>
          </div>
          <a href="#/categories" class="text-link">All categories &rarr;</a>
        </div>
        <div class="category-grid">
          ${CATEGORIES.map((cat) => {
            const count = PRODUCTS.filter((p) => p.category === cat.id).length;
            return `
              <a href="#/shop?category=${escapeHTML(cat.id)}" class="category-card">
                <img class="category-thumb" src="${escapeHTML(cat.image)}" alt="${escapeHTML(cat.name)}" loading="lazy" />
                <div class="category-info">
                  <h3>${escapeHTML(cat.name)}</h3>
                  <div class="category-meta">${count} Products &middot; ${escapeHTML(cat.cataloguePages)}</div>
                </div>
              </a>
            `;
          }).join('')}
        </div>
      </div>
    </section>

    <!-- Featured Products -->
    <section class="section section-subtle">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="section-kicker">Curated Essentials</span>
            <h2 class="section-title">Featured Selpak Packs</h2>
            <p class="section-subtitle">Everyday staples selected across bath, kitchen, facial care, and hygiene.</p>
          </div>
          <a href="#/shop" class="btn btn-secondary">Shop All ${PRODUCTS.length} Products</a>
        </div>
        <div class="product-grid">
          ${featuredProducts.map(renderProductCard).join('')}
        </div>
      </div>
    </section>

    ${
      bestSellers.length > 0
        ? `
      <!-- Best Sellers Collection (Rendered strictly because STORE_CONFIG.bestSellerIds is configured) -->
      <section class="section">
        <div class="container">
          <div class="section-header">
            <div>
              <span class="section-kicker">Most Replenished</span>
              <h2 class="section-title">Best Sellers Collection</h2>
              <p class="section-subtitle">High-repeat multi-packs and specialty household favorites.</p>
            </div>
            <a href="#/shop?filter=bestsellers" class="text-link">View all Best Sellers &rarr;</a>
          </div>
          <div class="product-grid">
            ${bestSellers.map(renderProductCard).join('')}
          </div>
        </div>
      </section>
    `
        : ''
    }

    <!-- Promotional Value Pack Banner -->
    <section class="section" style="padding-top:16px;">
      <div class="container">
        <div class="promo-banner">
          <div>
            <h2>Stock Up with Selpak Bonus Promo Packs</h2>
            <p>
              Save per roll with factory-sealed promotional packs including 7+2, 14+4, 32+8 Toilet Rolls and 3+1 Kitchen Towels straight from the 2026 Catalogue.
            </p>
            <a href="#/shop?filter=promo" class="btn btn-secondary">Shop Promo Packs</a>
          </div>
          <div class="promo-banner-packs">
            ${promoProducts
              .map(
                (p) => `
              <a href="#/product/${escapeHTML(p.id)}" class="promo-pack-item">
                <div class="promo-pack-title">${escapeHTML(p.tag || p.packSize)}</div>
                <div class="promo-pack-meta">${escapeHTML(p.name.replace('Selpak ', ''))}</div>
                <div style="margin-top:6px;font-weight:700;" class="tabular-nums">${formatINR(p.mrp)}</div>
              </a>
            `
              )
              .join('')}
          </div>
        </div>
      </div>
    </section>

    <!-- Brand Benefits -->
    <section class="section section-subtle">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="section-kicker">Why Selpak</span>
            <h2 class="section-title">Engineered for Everyday Hygiene</h2>
          </div>
          <a href="#/about" class="text-link">Our quality story &rarr;</a>
        </div>
        <div class="benefits-grid">
          ${BRAND_BENEFITS.map(
            (b) => `
            <div class="benefit-card">
              <div class="benefit-num">${escapeHTML(b.num)}.</div>
              <h3>${escapeHTML(b.title)}</h3>
              <p>${escapeHTML(b.body)}</p>
            </div>
          `
          ).join('')}
        </div>
      </div>
    </section>

    <!-- Demo Customer Reviews -->
    <section class="section">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="section-kicker">Customer Feedback (Demo)</span>
            <h2 class="section-title">Trusted in Homes Across India</h2>
          </div>
        </div>
        <div class="reviews-grid">
          ${DEMO_REVIEWS.map(
            (r) => `
            <article class="review-card">
              <div class="review-rating">${escapeHTML(r.rating)}</div>
              <p class="review-quote">“${escapeHTML(r.quote)}”</p>
              <div class="review-author">${escapeHTML(r.author)}</div>
            </article>
          `
          ).join('')}
        </div>
      </div>
    </section>

    ${renderRecentlyViewedSection()}
  `;
}

/* ==================== 2. SHOP PAGE ==================== */
export function renderShopPage(query) {
  const params = new URLSearchParams(query || '');
  const activeCat = params.get('category') || 'all';
  const filterMode = params.get('filter') || '';
  const initialQuery = params.get('q') || '';
  const initialSort = params.get('sort') || 'featured';

  const tabs = getShopCategoryTabs();

  return `
    <section class="page-banner">
      <div class="container">
        <h1>Shop Selpak 2026 Catalogue</h1>
        <p>Filter by household category, search by pack size or barcode, and add directly to your cart with official 2026 Catalogue MRP.</p>
      </div>
    </section>

    <section class="section" style="padding-top:32px;">
      <div class="container">
        <div class="shop-controls">
          <div class="filter-bar" role="tablist" aria-label="Product categories">
            ${tabs
              .map(
                (t) => `
              <button
                type="button"
                class="filter-tab ${activeCat === t.id && !filterMode ? 'is-active' : ''}"
                data-shop-cat="${escapeHTML(t.id)}"
              >
                ${escapeHTML(t.name)}
              </button>
            `
              )
              .join('')}
            ${
              STORE_CONFIG.bestSellerIds.length > 0
                ? `<button type="button" class="filter-tab ${filterMode === 'bestsellers' ? 'is-active' : ''}" data-shop-special="bestsellers">Best Sellers</button>`
                : ''
            }
            <button type="button" class="filter-tab ${filterMode === 'promo' ? 'is-active' : ''}" data-shop-special="promo">Promo Packs</button>
          </div>

          <div class="shop-search-sort">
            <div class="shop-search-wrap">
              <label for="shop-search-input" class="sr-only">Filter products</label>
              <input
                id="shop-search-input"
                type="search"
                class="search-input"
                style="width:100%;"
                placeholder="Search by name, ply, pack size, or barcode..."
                value="${escapeHTML(initialQuery)}"
              />
            </div>

            <div style="display:flex;align-items:center;gap:12px;">
              <span id="shop-result-count" class="tabular-nums" style="font-size:14px;color:var(--text-muted);"></span>
              <label for="shop-sort-select" class="sr-only">Sort products</label>
              <select id="shop-sort-select" class="shop-select">
                <option value="featured" ${initialSort === 'featured' ? 'selected' : ''}>Sort: Catalogue Order</option>
                <option value="price-asc" ${initialSort === 'price-asc' ? 'selected' : ''}>MRP: Low to High</option>
                <option value="price-desc" ${initialSort === 'price-desc' ? 'selected' : ''}>MRP: High to Low</option>
                <option value="name-asc" ${initialSort === 'name-asc' ? 'selected' : ''}>Name: A to Z</option>
              </select>
            </div>
          </div>
        </div>

        <div id="shop-grid-output"></div>
      </div>
    </section>
  `;
}

export function bindShopPage(query) {
  const params = new URLSearchParams(query || '');
  let activeCategory = params.get('category') || 'all';
  let specialFilter = params.get('filter') || '';
  let searchTerm = params.get('q') || '';
  let sortMode = params.get('sort') || 'featured';

  const searchInput = document.getElementById('shop-search-input');
  const sortSelect = document.getElementById('shop-sort-select');
  const gridOutput = document.getElementById('shop-grid-output');
  const countEl = document.getElementById('shop-result-count');

  function updateGrid() {
    if (!gridOutput || !countEl) return;

    // Update active tab styling
    document.querySelectorAll('[data-shop-cat]').forEach((btn) => {
      const isActive = !specialFilter && btn.getAttribute('data-shop-cat') === activeCategory;
      btn.classList.toggle('is-active', isActive);
    });
    document.querySelectorAll('[data-shop-special]').forEach((btn) => {
      const isActive = btn.getAttribute('data-shop-special') === specialFilter;
      btn.classList.toggle('is-active', isActive);
    });

    if (activeCategory === 'professional' && !specialFilter) {
      const q = searchTerm.trim().toLowerCase();
      const filteredPro = PROFESSIONAL_PRODUCTS.filter(
        (item) =>
          !q ||
          item.name.toLowerCase().includes(q) ||
          item.subCategory.toLowerCase().includes(q) ||
          item.specs.toLowerCase().includes(q) ||
          (item.barcode && item.barcode.includes(q))
      );
      countEl.textContent = `${filteredPro.length} Professional SKUs`;
      gridOutput.innerHTML =
        filteredPro.length > 0
          ? `<div style="margin-bottom:18px;padding:14px 16px;background:var(--bg-subtle);border:1px solid var(--border-hairline);border-radius:var(--radius-md);font-size:14px;color:var(--text-secondary);">
               <strong>Selpak Professional Series (Catalogue Pages 8–10):</strong> Commercial dispensers &amp; high-capacity refills. Retail MRPs are not listed in the 2026 PDF — click <em>Inquire</em> for institutional pricing.
             </div>
             <div class="product-grid">${filteredPro.map(renderProfessionalCard).join('')}</div>`
          : `<div class="empty-recovery-box"><h3>No Professional SKUs matched “${escapeHTML(searchTerm)}”</h3><button type="button" class="btn btn-secondary" id="reset-shop-filters">Reset Filters</button></div>`;
      return;
    }

    let list = searchProducts(searchTerm);

    if (specialFilter === 'bestsellers') {
      list = list.filter((p) => STORE_CONFIG.bestSellerIds.includes(p.id));
    } else if (specialFilter === 'promo') {
      list = list.filter((p) => p.name.includes('+') || p.name.toLowerCase().includes('promo'));
    } else if (activeCategory !== 'all') {
      list = list.filter((p) => p.category === activeCategory);
    }

    if (sortMode === 'price-asc') {
      list = [...list].sort((a, b) => a.mrp - b.mrp);
    } else if (sortMode === 'price-desc') {
      list = [...list].sort((a, b) => b.mrp - a.mrp);
    } else if (sortMode === 'name-asc') {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    }

    countEl.textContent = `${list.length} ${list.length === 1 ? 'Product' : 'Products'}`;

    if (list.length === 0) {
      gridOutput.innerHTML = `
        <div class="empty-recovery-box">
          <h3>No products matched your filter</h3>
          <p style="color:var(--text-secondary);margin:8px 0 18px;">Try clearing your search term or browsing all 40 Selpak retail SKUs.</p>
          <button type="button" class="btn btn-primary" id="reset-shop-filters">Show All Products</button>
        </div>
      `;
      document.getElementById('reset-shop-filters')?.addEventListener('click', () => {
        activeCategory = 'all';
        specialFilter = '';
        searchTerm = '';
        if (searchInput) searchInput.value = '';
        updateGrid();
      });
      return;
    }

    gridOutput.innerHTML = `<div class="product-grid">${list.map(renderProductCard).join('')}</div>`;
  }

  document.querySelectorAll('[data-shop-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.getAttribute('data-shop-cat') || 'all';
      specialFilter = '';
      updateGrid();
    });
  });

  document.querySelectorAll('[data-shop-special]').forEach((btn) => {
    btn.addEventListener('click', () => {
      specialFilter = btn.getAttribute('data-shop-special') || '';
      updateGrid();
    });
  });

  searchInput?.addEventListener('input', (e) => {
    searchTerm = e.target.value;
    updateGrid();
  });

  sortSelect?.addEventListener('change', (e) => {
    sortMode = e.target.value;
    updateGrid();
  });

  updateGrid();
}

/* ==================== 3. CATEGORIES PAGE ==================== */
export function renderCategoriesPage() {
  return `
    <section class="page-banner">
      <div class="container">
        <h1>All Selpak Categories</h1>
        <p>Browse all 6 household retail lines plus the Selpak Professional commercial dispenser system from the 2026 Catalogue.</p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="categories-directory-grid">
          ${CATEGORIES.map((cat) => {
            const items = PRODUCTS.filter((p) => p.category === cat.id);
            const minMrp = Math.min(...items.map((p) => p.mrp));
            const maxMrp = Math.max(...items.map((p) => p.mrp));
            return `
              <article class="product-card">
                <div class="product-stage">
                  <a href="#/shop?category=${escapeHTML(cat.id)}">
                    <img src="${escapeHTML(cat.image)}" alt="${escapeHTML(cat.name)}" loading="lazy" />
                  </a>
                </div>
                <div class="product-body">
                  <div class="product-kicker">${escapeHTML(cat.cataloguePages)} &middot; ${items.length} SKUs</div>
                  <h2 class="product-title" style="font-size:19px;">
                    <a href="#/shop?category=${escapeHTML(cat.id)}">${escapeHTML(cat.name)}</a>
                  </h2>
                  <p style="margin:0;font-size:14px;color:var(--text-secondary);">${escapeHTML(cat.description)}</p>
                  <div class="product-footer">
                    <div class="product-price-wrap">
                      <span class="product-price" style="font-size:16px;">${formatINR(minMrp)} – ${formatINR(maxMrp)}</span>
                      <span class="product-mrp-note">Catalogue MRP Range</span>
                    </div>
                    <a href="#/shop?category=${escapeHTML(cat.id)}" class="btn btn-primary btn-sm">Explore</a>
                  </div>
                </div>
              </article>
            `;
          }).join('')}

          <article class="product-card">
            <div class="product-stage">
              <a href="#/shop?category=professional">
                <img src="/assets/products/pro-vfold-towel.png" alt="Selpak Professional" loading="lazy" />
              </a>
            </div>
            <div class="product-body">
              <div class="product-kicker">Pages 8–10 &middot; ${PROFESSIONAL_PRODUCTS.length} Commercial SKUs</div>
              <h2 class="product-title" style="font-size:19px;">
                <a href="#/shop?category=professional">Selpak Professional</a>
              </h2>
              <p style="margin:0;font-size:14px;color:var(--text-secondary);">
                Centre-feed, V-Fold, Z-Fold, JRT toilet roll, and Domi napkin dispensers engineered for offices, hospitality, and commercial washrooms.
              </p>
              <div class="product-footer">
                <div class="product-price-wrap">
                  <span class="product-price" style="font-size:15px;">Bulk / Commercial</span>
                  <span class="product-mrp-note">MRP on Quote</span>
                </div>
                <a href="#/shop?category=professional" class="btn btn-secondary btn-sm">View Specs</a>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  `;
}

/* ==================== 4. PRODUCT DETAILS PAGE ==================== */
export function renderProductDetailPage(productId) {
  const product = getProductById(productId);
  if (!product) {
    return `
      <section class="section">
        <div class="container">
          <div class="empty-recovery-box">
            <h1>Product not found</h1>
            <p style="color:var(--text-secondary);margin:10px 0 20px;">The requested item could not be found in the 2026 Selpak Catalogue.</p>
            <a href="#/shop" class="btn btn-primary">Return to Shop</a>
          </div>
        </div>
      </section>
    `;
  }

  recordRecentlyViewed(product.id);
  const category = getCategoryById(product.category);
  const wished = isInWishlist(product.id);

  // Frequently Bought Together items (Current product + up to 2 complementary items)
  const fbtCompanions = (product.fbtIds || [])
    .map((id) => getProductById(id))
    .filter(Boolean)
    .slice(0, 2);
  const fbtBundle = [product, ...fbtCompanions];
  const fbtInitialTotal = fbtBundle.reduce((s, item) => s + item.mrp, 0);

  // Related Products (Same category first, then others)
  const sameCat = PRODUCTS.filter((p) => p.category === product.category && p.id !== product.id);
  const related = sameCat.slice(0, 4);

  return `
    <section class="section" style="padding-top:28px;">
      <div class="container">
        <nav class="breadcrumbs" aria-label="Breadcrumb">
          <a href="#/">Home</a>
          <span aria-hidden="true">/</span>
          <a href="#/shop?category=${escapeHTML(product.category)}">${escapeHTML(category ? category.name : product.category)}</a>
          <span aria-hidden="true">/</span>
          <span>${escapeHTML(product.name)}</span>
        </nav>

        <div class="pdp-grid">
          <div class="pdp-gallery">
            <img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}" referrerpolicy="no-referrer" />
          </div>

          <div>
            <div class="pdp-meta-line">
              ${escapeHTML(category ? category.name : product.category)} &middot; ${escapeHTML(product.subLine)}
            </div>
            <h1 class="pdp-title">${escapeHTML(product.name)}</h1>
            <p style="margin:0 0 18px;color:var(--text-secondary);">${escapeHTML(product.description)}</p>

            <div class="pdp-price-block">
              <span class="pdp-price">${formatINR(product.mrp)}</span>
              <span class="pdp-tax-note">Official 2026 Catalogue MRP &middot; Inclusive of pack taxes</span>
            </div>

            <table class="pdp-specs-table" aria-label="Product specifications">
              <tbody>
                <tr>
                  <th>Pack Size</th>
                  <td>${escapeHTML(product.packSize)}</td>
                </tr>
                <tr>
                  <th>Ply / Construction</th>
                  <td>${escapeHTML(product.ply)}</td>
                </tr>
                <tr>
                  <th>Master Case Quantity</th>
                  <td class="tabular-nums">${escapeHTML(product.caseQty)} packs / case</td>
                </tr>
                <tr>
                  <th>Product Barcode (EAN-13)</th>
                  <td class="font-mono">${escapeHTML(product.barcode)}</td>
                </tr>
              </tbody>
            </table>

            <div id="pdp-primary-buy" class="pdp-buy-row">
              <div class="qty-stepper">
                <button type="button" class="qty-btn" id="pdp-qty-dec" aria-label="Decrease quantity">&minus;</button>
                <span class="qty-val tabular-nums" id="pdp-qty-val">1</span>
                <button type="button" class="qty-btn" id="pdp-qty-inc" aria-label="Increase quantity">+</button>
              </div>
              <button
                type="button"
                class="btn btn-primary btn-lg pdp-add-btn"
                id="pdp-add-btn"
                data-id="${escapeHTML(product.id)}"
              >
                Add to Cart &middot; ${formatINR(product.mrp)}
              </button>
              <button
                type="button"
                class="btn btn-secondary btn-lg"
                data-action="toggle-wishlist"
                data-id="${escapeHTML(product.id)}"
                id="pdp-wish-btn"
              >
                ${wished ? 'Saved in Wishlist' : 'Save to Wishlist'}
              </button>
            </div>
          </div>
        </div>

        <!-- Frequently Bought Together (Clearly Marked Recommendations) -->
        ${
          fbtBundle.length > 1
            ? `
          <div class="fbt-box" aria-labelledby="fbt-heading">
            <span class="section-kicker">Recommended Bundle</span>
            <h2 id="fbt-heading" style="font-size:22px;">Frequently Bought Together</h2>
            <p style="margin:6px 0 0;font-size:14px;color:var(--text-secondary);">
              Recommended household pairing based on complementary bathroom, kitchen, and personal-care essentials.
            </p>
            <div class="fbt-grid">
              <div class="fbt-items">
                ${fbtBundle
                  .map(
                    (item, idx) => `
                  <div class="fbt-item">
                    <img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}" />
                    <label>
                      <input
                        type="checkbox"
                        class="fbt-checkbox"
                        data-id="${escapeHTML(item.id)}"
                        data-price="${item.mrp}"
                        checked
                      />
                      <span>${idx === 0 ? 'This item: ' : ''}${escapeHTML(item.name)}</span>
                    </label>
                    <div style="font-size:13px;color:var(--text-muted);">${escapeHTML(item.packSize)}</div>
                    <strong class="tabular-nums" style="color:var(--bg-blue);">${formatINR(item.mrp)}</strong>
                  </div>
                `
                  )
                  .join('')}
              </div>

              <div class="fbt-summary">
                <div style="font-size:13px;color:var(--text-muted);">Selected Bundle Total</div>
                <div id="fbt-total-price" style="font-family:var(--font-display);font-size:26px;font-weight:800;margin:4px 0 14px;" class="tabular-nums">
                  ${formatINR(fbtInitialTotal)}
                </div>
                <button type="button" id="fbt-add-selected" class="btn btn-primary btn-full">
                  Add Selected to Cart
                </button>
              </div>
            </div>
          </div>
        `
            : ''
        }

        <!-- Related Products -->
        ${
          related.length > 0
            ? `
          <div style="margin-top:56px;">
            <div class="section-header">
              <div>
                <span class="section-kicker">Same Category</span>
                <h2 class="section-title">Related Products</h2>
              </div>
              <a href="#/shop?category=${escapeHTML(product.category)}" class="text-link">View all in ${escapeHTML(category ? category.shortName : 'Category')} &rarr;</a>
            </div>
            <div class="product-grid">
              ${related.map(renderProductCard).join('')}
            </div>
          </div>
        `
            : ''
        }
      </div>
    </section>

    ${renderRecentlyViewedSection(product.id)}

    <!-- Sticky Add-to-Cart Bar -->
    <div id="pdp-sticky-bar" class="pdp-sticky-bar" aria-label="Quick purchase bar">
      <div class="container pdp-sticky-inner">
        <div class="pdp-sticky-info">
          <img class="pdp-sticky-thumb" src="${escapeHTML(product.image)}" alt="" />
          <div style="min-width:0;">
            <div class="pdp-sticky-title">${escapeHTML(product.name)}</div>
            <div class="pdp-sticky-price">${formatINR(product.mrp)} &middot; ${escapeHTML(product.packSize)}</div>
          </div>
        </div>
        <button type="button" class="btn btn-primary" id="pdp-sticky-add" data-id="${escapeHTML(product.id)}">
          Add to Cart
        </button>
      </div>
    </div>
  `;
}

export function bindProductDetailPage(productId, onCartUpdated) {
  const product = getProductById(productId);
  if (!product) return;

  let qty = 1;
  const qtyValEl = document.getElementById('pdp-qty-val');
  const primaryAddBtn = document.getElementById('pdp-add-btn');

  function syncQty() {
    if (qtyValEl) qtyValEl.textContent = String(qty);
    if (primaryAddBtn) {
      primaryAddBtn.textContent = `Add to Cart · ${formatINR(product.mrp * qty)}`;
    }
  }

  document.getElementById('pdp-qty-dec')?.addEventListener('click', () => {
    if (qty > 1) {
      qty -= 1;
      syncQty();
    }
  });

  document.getElementById('pdp-qty-inc')?.addEventListener('click', () => {
    qty += 1;
    syncQty();
  });

  primaryAddBtn?.addEventListener('click', () => {
    addToCart(product.id, qty);
    onCartUpdated(`${qty} × ${product.name} added to cart.`);
  });

  document.getElementById('pdp-sticky-add')?.addEventListener('click', () => {
    addToCart(product.id, qty);
    onCartUpdated(`${qty} × ${product.name} added to cart.`);
  });

  // Sticky Add to Cart observer
  const primaryBuyEl = document.getElementById('pdp-primary-buy');
  const stickyBar = document.getElementById('pdp-sticky-bar');
  if (primaryBuyEl && stickyBar && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        stickyBar.classList.toggle('is-visible', !entry.isIntersecting);
      },
      { threshold: 0.1 }
    );
    observer.observe(primaryBuyEl);
    registerCleanup(() => observer.disconnect());
  }

  // Frequently Bought Together logic
  const checkboxes = Array.from(document.querySelectorAll('.fbt-checkbox'));
  const totalEl = document.getElementById('fbt-total-price');
  const fbtBtn = document.getElementById('fbt-add-selected');

  function updateFbtTotal() {
    const selected = checkboxes.filter((cb) => cb.checked);
    const total = selected.reduce((sum, cb) => sum + Number(cb.getAttribute('data-price') || 0), 0);
    if (totalEl) totalEl.textContent = formatINR(total);
    if (fbtBtn) {
      fbtBtn.disabled = selected.length === 0;
      fbtBtn.textContent =
        selected.length === 0 ? 'Select at least 1 item' : `Add ${selected.length} Selected to Cart`;
    }
  }

  checkboxes.forEach((cb) => cb.addEventListener('change', updateFbtTotal));
  fbtBtn?.addEventListener('click', () => {
    const ids = checkboxes.filter((cb) => cb.checked).map((cb) => cb.getAttribute('data-id'));
    const added = addManyToCart(ids);
    if (added > 0) {
      onCartUpdated(`Added ${added} bundled item${added > 1 ? 's' : ''} to cart.`);
    }
  });
}

/* ==================== 5. WISHLIST PAGE ==================== */
export function renderWishlistPage() {
  const items = getWishlistProducts();

  return `
    <section class="page-banner">
      <div class="container">
        <h1>Saved Wishlist</h1>
        <p>Keep track of your preferred Selpak packs and move them directly to your shopping cart when ready.</p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        ${
          items.length === 0
            ? `
          <div class="empty-recovery-box">
            <h2>No saved items yet</h2>
            <p style="color:var(--text-secondary);margin:8px auto 20px;max-width:48ch;">
              Tap the heart icon on any Selpak pack while browsing to bookmark items for your next household restock.
            </p>
            <a href="#/shop" class="btn btn-primary">Explore Products</a>
          </div>
        `
            : `
          <div class="section-header">
            <div>
              <span class="section-kicker">${items.length} Saved ${items.length === 1 ? 'Item' : 'Items'}</span>
              <h2 class="section-title">Your Bookmarked Packs</h2>
            </div>
            <button type="button" id="wishlist-add-all" class="btn btn-primary">Add All to Cart</button>
          </div>
          <div class="product-grid">
            ${items.map(renderProductCard).join('')}
          </div>
        `
        }
      </div>
    </section>
  `;
}

export function bindWishlistPage(onCartUpdated) {
  document.getElementById('wishlist-add-all')?.addEventListener('click', () => {
    const ids = getWishlistProducts().map((p) => p.id);
    const count = addManyToCart(ids);
    if (count > 0) {
      onCartUpdated(`Moved ${count} wishlist item${count > 1 ? 's' : ''} to cart.`);
    }
  });
}

/* ==================== 6. CART PAGE ==================== */
export function renderCartPage() {
  const { items, itemCount, subtotal, freeShippingRemaining, qualifiesFreeShipping, standardShipping } =
    getCartDetails();
  const total = subtotal + standardShipping;
  const progressPct = Math.min(100, Math.round((subtotal / STORE_CONFIG.freeShippingThreshold) * 100));

  return `
    <section class="page-banner">
      <div class="container">
        <h1>Shopping Cart</h1>
        <p>${itemCount} ${itemCount === 1 ? 'pack' : 'packs'} in your cart &middot; Transparent 2026 Catalogue MRP</p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        ${
          items.length === 0
            ? renderEmptyCartRecovery(false)
            : `
          <div class="cart-layout">
            <div class="cart-list">
              ${items
                .map(
                  (item) => `
                <article class="cart-item-row">
                  <img class="cart-item-img" src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}" />
                  <div>
                    <h2 style="font-size:16px;font-weight:700;margin-bottom:4px;">
                      <a href="#/product/${escapeHTML(item.id)}">${escapeHTML(item.name)}</a>
                    </h2>
                    <div style="font-size:13px;color:var(--text-muted);margin-bottom:10px;">
                      ${escapeHTML(item.packSize)} &middot; ${formatINR(item.mrp)} MRP &middot; Barcode <span class="font-mono">${escapeHTML(item.barcode)}</span>
                    </div>
                    <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
                      <div class="qty-stepper" style="height:38px;">
                        <button type="button" class="qty-btn" data-action="cart-dec" data-id="${escapeHTML(item.id)}" aria-label="Decrease quantity">&minus;</button>
                        <span class="qty-val tabular-nums">${item.qty}</span>
                        <button type="button" class="qty-btn" data-action="cart-inc" data-id="${escapeHTML(item.id)}" aria-label="Increase quantity">+</button>
                      </div>
                      <button type="button" class="btn btn-ghost btn-sm" data-action="remove-cart" data-id="${escapeHTML(item.id)}">Remove</button>
                    </div>
                  </div>
                  <div class="cart-item-total">
                    <span class="cart-item-total-label">Line Total</span>
                    <div style="font-family:var(--font-display);font-size:18px;font-weight:800;" class="tabular-nums">
                      ${formatINR(item.lineTotal)}
                    </div>
                  </div>
                </article>
              `
                )
                .join('')}
            </div>

            <aside class="summary-card">
              <h2 style="font-size:19px;margin-bottom:16px;">Order Summary</h2>
              <div class="shipping-meter">
                ${
                  qualifiesFreeShipping
                    ? `<span style="color:var(--success);font-weight:600;">Free standard delivery unlocked (₹999+)</span>`
                    : `Add <strong>${formatINR(freeShippingRemaining)}</strong> more for free standard delivery`
                }
                <div class="shipping-bar-track">
                  <div class="shipping-bar-fill" style="width:${progressPct}%;"></div>
                </div>
              </div>
              <div class="summary-line">
                <span>Subtotal (${itemCount} packs)</span>
                <span class="tabular-nums">${formatINR(subtotal)}</span>
              </div>
              <div class="summary-line">
                <span>Standard Delivery</span>
                <span class="tabular-nums">${standardShipping === 0 ? 'Free' : formatINR(standardShipping)}</span>
              </div>
              <div class="summary-total">
                <span>Estimated Total</span>
                <span class="tabular-nums">${formatINR(total)}</span>
              </div>
              <p style="font-size:12px;color:var(--text-muted);margin:12px 0 18px;">
                Simulated checkout — no real payment gateway or charge will occur.
              </p>
              <a href="#/checkout" class="btn btn-primary btn-lg btn-full">Proceed to Simulated Checkout</a>
              <a href="#/shop" class="btn btn-secondary btn-full" style="margin-top:10px;">Continue Shopping</a>
            </aside>
          </div>
        `
        }
      </div>
    </section>
  `;
}

/* ==================== 7. SIMULATED CHECKOUT PAGE ==================== */
export function renderCheckoutPage() {
  const { items, subtotal, qualifiesFreeShipping } = getCartDetails();
  const { orders } = getState();

  return `
    <section class="page-banner">
      <div class="container">
        <h1>Simulated Checkout</h1>
        <p>Complete your demo order summary locally in the browser with no backend or payment gateway.</p>
      </div>
    </section>

    <section class="section" style="padding-top:28px;">
      <div class="container">
        <div class="sim-notice" role="status">
          Simulated Checkout Mode: This storefront operates strictly in-browser with Vanilla JavaScript. No real payment, card charge, or external dispatch takes place.
        </div>

        <div id="checkout-root">
          ${
            items.length === 0
              ? orders.length > 0
                ? renderOrderReceipt(orders[0])
                : renderEmptyCartRecovery(false)
              : renderCheckoutFlowShell()
          }
        </div>
      </div>
    </section>
  `;
}

function renderCheckoutFlowShell() {
  return `
    <div id="checkout-progress" class="checkout-progress" aria-label="Checkout progress">
      <div class="progress-step is-active" data-step="1">1. Contact &amp; Delivery</div>
      <div class="progress-step" data-step="2">2. Shipping Method</div>
      <div class="progress-step" data-step="3">3. Payment Simulation</div>
      <div class="progress-step" data-step="4">4. Order Confirmed</div>
    </div>

    <div class="cart-layout">
      <div id="checkout-step-container" class="checkout-panel"></div>
      <aside id="checkout-summary-aside" class="summary-card"></aside>
    </div>
  `;
}

function renderOrderReceipt(order) {
  return `
    <div id="checkout-progress" class="checkout-progress" aria-label="Checkout progress">
      <div class="progress-step is-done">1. Contact &amp; Delivery</div>
      <div class="progress-step is-done">2. Shipping Method</div>
      <div class="progress-step is-done">3. Payment Simulation</div>
      <div class="progress-step is-active">4. Order Confirmed</div>
    </div>

    <div class="receipt-card">
      <div style="font-size:13px;font-weight:700;color:var(--success);margin-bottom:6px;">SIMULATED ORDER CONFIRMED</div>
      <h2 style="font-size:26px;margin-bottom:8px;">Order #${escapeHTML(order.orderNumber)} Confirmed</h2>
      <p style="margin:0 0 22px;color:var(--text-secondary);">
        Placed on ${escapeHTML(order.createdAt)} (Local Browser Simulation — No real transaction processed).
      </p>

      <div class="receipt-meta-grid">
        <div>
          <strong>Delivery Recipient</strong><br />
          ${escapeHTML(order.customer.fullName)}<br />
          ${escapeHTML(order.customer.phone)} &middot; ${escapeHTML(order.customer.email)}<br />
          ${escapeHTML(order.customer.address)}, ${escapeHTML(order.customer.city)}, ${escapeHTML(order.customer.state)} - ${escapeHTML(order.customer.pincode)}
        </div>
        <div>
          <strong>Simulated Payment &amp; Shipping</strong><br />
          Shipping: ${escapeHTML(order.shippingLabel)}<br />
          Payment: ${escapeHTML(order.paymentMethod)} (Simulated)<br />
          Total Amount: <strong class="tabular-nums">${formatINR(order.total)}</strong>
        </div>
      </div>

      <h3 style="font-size:16px;margin-bottom:10px;">Itemized Receipt</h3>
      <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:24px;">
        ${order.items
          .map(
            (i) => `
          <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--border-hairline);font-size:14px;">
            <span>${i.qty} &times; ${escapeHTML(i.name)} (${escapeHTML(i.packSize)})</span>
            <strong class="tabular-nums">${formatINR(i.lineTotal)}</strong>
          </div>
        `
          )
          .join('')}
      </div>

      <div style="display:flex;gap:12px;flex-wrap:wrap;">
        <a href="#/shop" class="btn btn-primary">Continue Shopping</a>
        <a href="#/" class="btn btn-secondary">Back to Home</a>
      </div>
    </div>
  `;
}

export function bindCheckoutPage(showToast) {
  const { items, subtotal, qualifiesFreeShipping } = getCartDetails();
  if (items.length === 0) return;

  let currentStep = 1;
  const draft = {
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    shippingMethod: 'standard',
    paymentMethod: 'Simulated Cash on Delivery (COD)',
  };

  const stepContainer = document.getElementById('checkout-step-container');
  const summaryAside = document.getElementById('checkout-summary-aside');

  function getShippingCost() {
    if (draft.shippingMethod === 'express') return STORE_CONFIG.expressShippingFee;
    return qualifiesFreeShipping ? 0 : STORE_CONFIG.standardShippingFee;
  }

  function updateSummary() {
    if (!summaryAside) return;
    const shipCost = getShippingCost();
    const total = subtotal + shipCost;
    summaryAside.innerHTML = `
      <h2 style="font-size:18px;margin-bottom:14px;">Order Summary</h2>
      <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:14px;">
        ${items
          .map(
            (i) => `
          <div style="display:flex;justify-content:space-between;gap:10px;font-size:13px;">
            <span>${i.qty} &times; ${escapeHTML(i.name)}</span>
            <span class="tabular-nums" style="font-weight:600;">${formatINR(i.lineTotal)}</span>
          </div>
        `
          )
          .join('')}
      </div>
      <div class="summary-line" style="border-top:1px solid var(--border-hairline);padding-top:12px;">
        <span>Subtotal</span>
        <span class="tabular-nums">${formatINR(subtotal)}</span>
      </div>
      <div class="summary-line">
        <span>Delivery (${draft.shippingMethod === 'express' ? 'Express' : 'Standard'})</span>
        <span class="tabular-nums">${shipCost === 0 ? 'Free' : formatINR(shipCost)}</span>
      </div>
      <div class="summary-total">
        <span>Total Payable (Simulated)</span>
        <span class="tabular-nums">${formatINR(total)}</span>
      </div>
    `;
  }

  function updateProgressIndicator() {
    document.querySelectorAll('#checkout-progress .progress-step').forEach((el) => {
      const s = Number(el.getAttribute('data-step'));
      el.classList.remove('is-active', 'is-done');
      if (s === currentStep) el.classList.add('is-active');
      else if (s < currentStep) el.classList.add('is-done');
    });
  }

  function renderStep() {
    if (!stepContainer) return;
    updateProgressIndicator();
    updateSummary();

    if (currentStep === 1) {
      stepContainer.innerHTML = `
        <h2 style="font-size:20px;margin-bottom:16px;">Step 1: Contact &amp; Delivery Details</h2>
        <form id="checkout-step1-form" class="form-grid" novalidate>
          <div class="form-field form-field-full">
            <label class="form-label" for="co-name">Full Name</label>
            <input id="co-name" class="form-input" required value="${escapeHTML(draft.fullName)}" placeholder="e.g., Priya Sharma" />
          </div>
          <div class="form-field">
            <label class="form-label" for="co-email">Email Address</label>
            <input id="co-email" type="email" class="form-input" required value="${escapeHTML(draft.email)}" placeholder="you@example.com" />
          </div>
          <div class="form-field">
            <label class="form-label" for="co-phone">Mobile Number</label>
            <input id="co-phone" type="tel" class="form-input" required value="${escapeHTML(draft.phone)}" placeholder="10-digit mobile number" />
          </div>
          <div class="form-field form-field-full">
            <label class="form-label" for="co-address">Street Address / Apartment</label>
            <input id="co-address" class="form-input" required value="${escapeHTML(draft.address)}" placeholder="House No., Street, Locality" />
          </div>
          <div class="form-field">
            <label class="form-label" for="co-city">City</label>
            <input id="co-city" class="form-input" required value="${escapeHTML(draft.city)}" placeholder="Mumbai" />
          </div>
          <div class="form-field">
            <label class="form-label" for="co-state">State</label>
            <input id="co-state" class="form-input" required value="${escapeHTML(draft.state)}" placeholder="Maharashtra" />
          </div>
          <div class="form-field">
            <label class="form-label" for="co-pin">Postal PIN Code</label>
            <input id="co-pin" class="form-input" required value="${escapeHTML(draft.pincode)}" placeholder="400001" />
          </div>
          <div id="co-step1-error" class="form-field-full" style="color:var(--danger);font-size:13px;" aria-live="polite"></div>
          <div class="form-field-full" style="display:flex;justify-content:flex-end;margin-top:6px;">
            <button type="submit" class="btn btn-primary btn-lg">Continue to Shipping &rarr;</button>
          </div>
        </form>
      `;

      document.getElementById('checkout-step1-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        draft.fullName = document.getElementById('co-name').value.trim();
        draft.email = document.getElementById('co-email').value.trim();
        draft.phone = document.getElementById('co-phone').value.trim();
        draft.address = document.getElementById('co-address').value.trim();
        draft.city = document.getElementById('co-city').value.trim();
        draft.state = document.getElementById('co-state').value.trim();
        draft.pincode = document.getElementById('co-pin').value.trim();

        const errEl = document.getElementById('co-step1-error');
        if (!draft.fullName || !draft.email.includes('@') || draft.phone.length < 8 || !draft.address || !draft.city || !draft.pincode) {
          if (errEl) errEl.textContent = 'Please complete all required delivery fields with valid contact details.';
          return;
        }
        currentStep = 2;
        renderStep();
      });
      return;
    }

    if (currentStep === 2) {
      stepContainer.innerHTML = `
        <h2 style="font-size:20px;margin-bottom:16px;">Step 2: Choose Simulated Delivery Method</h2>
        <div style="display:flex;flex-direction:column;gap:12px;margin-bottom:24px;">
          <label class="radio-card">
            <input type="radio" name="ship_method" value="standard" ${draft.shippingMethod === 'standard' ? 'checked' : ''} />
            <div>
              <strong>Standard Home Delivery (2–4 Business Days)</strong>
              <div style="font-size:13px;color:var(--text-secondary);">
                ${qualifiesFreeShipping ? 'Complimentary on orders ₹999+' : `Flat ${formatINR(STORE_CONFIG.standardShippingFee)} delivery fee`}
              </div>
            </div>
          </label>
          <label class="radio-card">
            <input type="radio" name="ship_method" value="express" ${draft.shippingMethod === 'express' ? 'checked' : ''} />
            <div>
              <strong>Express Priority Dispatch (Next-Day Demo Estimate)</strong>
              <div style="font-size:13px;color:var(--text-secondary);">
                ${formatINR(STORE_CONFIG.expressShippingFee)} priority handling
              </div>
            </div>
          </label>
        </div>
        <div style="display:flex;justify-content:space-between;gap:12px;">
          <button type="button" id="co-back-1" class="btn btn-secondary">&larr; Back</button>
          <button type="button" id="co-next-3" class="btn btn-primary btn-lg">Continue to Payment Simulation &rarr;</button>
        </div>
      `;

      document.querySelectorAll('input[name="ship_method"]').forEach((input) => {
        input.addEventListener('change', (e) => {
          draft.shippingMethod = e.target.value;
          updateSummary();
        });
      });

      document.getElementById('co-back-1')?.addEventListener('click', () => {
        currentStep = 1;
        renderStep();
      });

      document.getElementById('co-next-3')?.addEventListener('click', () => {
        currentStep = 3;
        renderStep();
      });
      return;
    }

    if (currentStep === 3) {
      stepContainer.innerHTML = `
        <h2 style="font-size:20px;margin-bottom:8px;">Step 3: Payment Simulation (No Real Charge)</h2>
        <p style="margin:0 0 18px;font-size:14px;color:var(--text-secondary);">
          Select a simulated settlement method below to generate your local confirmation receipt.
        </p>
        <div style="display:flex;flex-direction:column;gap:12px;margin-bottom:24px;">
          ${[
            'Simulated Cash on Delivery (COD)',
            'Simulated UPI / QR Verification',
            'Simulated Credit / Debit Card Demo',
          ]
            .map(
              (method) => `
            <label class="radio-card">
              <input type="radio" name="pay_method" value="${escapeHTML(method)}" ${draft.paymentMethod === method ? 'checked' : ''} />
              <div>
                <strong>${escapeHTML(method)}</strong>
                <div style="font-size:12px;color:var(--text-muted);">Local simulation only — no payment gateway invoked.</div>
              </div>
            </label>
          `
            )
            .join('')}
        </div>
        <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;">
          <button type="button" id="co-back-2" class="btn btn-secondary">&larr; Back</button>
          <button type="button" id="co-place-order" class="btn btn-primary btn-lg">Place Simulated Order</button>
        </div>
      `;

      document.querySelectorAll('input[name="pay_method"]').forEach((input) => {
        input.addEventListener('change', (e) => {
          draft.paymentMethod = e.target.value;
        });
      });

      document.getElementById('co-back-2')?.addEventListener('click', () => {
        currentStep = 2;
        renderStep();
      });

      document.getElementById('co-place-order')?.addEventListener('click', () => {
        const shipCost = getShippingCost();
        const order = placeSimulatedOrder({
          customer: {
            fullName: draft.fullName,
            email: draft.email,
            phone: draft.phone,
            address: draft.address,
            city: draft.city,
            state: draft.state,
            pincode: draft.pincode,
          },
          shippingLabel: draft.shippingMethod === 'express' ? 'Express Priority (Simulated)' : 'Standard Delivery (Simulated)',
          shippingCost: shipCost,
          paymentMethod: draft.paymentMethod,
          items,
          subtotal,
          total: subtotal + shipCost,
        });

        const checkoutRoot = document.getElementById('checkout-root');
        if (checkoutRoot) {
          checkoutRoot.innerHTML = renderOrderReceipt(order);
        }
        showToast(`Simulated order #${order.orderNumber} confirmed.`);
      });
    }
  }

  renderStep();
}

/* ==================== 8. ABOUT PAGE ==================== */
export function renderAboutPage() {
  return `
    <section class="page-banner">
      <div class="container">
        <h1>About Selpak</h1>
        <p>Crafted by Eczacıbaşı Consumer Products for soft, dependable household hygiene across every room.</p>
      </div>
    </section>

    <section class="section">
      <div class="container about-split-grid">
        <div>
          <span class="section-kicker">2026 Product Lineup</span>
          <h2 class="section-title" style="margin-bottom:14px;">Multi-Layer Comfort Meets Everyday Utility</h2>
          <p style="color:var(--text-secondary);">
            From 3-Ply Super Soft bath tissue and 4-Ply Deluxe cushions to bamboo-enriched kitchen towels and Calorie Absorb oil-blotting sheets, Selpak products are engineered to deliver wet strength without sacrificing gentleness.
          </p>
          <p style="color:var(--text-secondary);">
            Every SKU listed on this storefront mirrors the official Selpak Product Catalogue 2026 — complete with verified MRP, master case counts, and EAN-13 product barcodes.
          </p>
          <div style="margin-top:24px;display:flex;gap:12px;flex-wrap:wrap;">
            <a href="#/shop" class="btn btn-primary">Explore Catalogue</a>
            <a href="#/contact" class="btn btn-secondary">Contact Distributor</a>
          </div>
        </div>
        <div class="about-emblem-card">
          <img src="/assets/products/selpak-hero-mark.png" alt="Selpak Official Heart Emblem" class="about-emblem-img" />
          <p style="margin:16px 0 0;font-size:13px;color:var(--text-muted);">
            Authorized Catalogue Distribution: ${escapeHTML(STORE_CONFIG.distributor.name)}, ${escapeHTML(STORE_CONFIG.distributor.city)}
          </p>
        </div>
      </div>
    </section>

    <section class="section section-subtle">
      <div class="container">
        <div class="benefits-grid">
          ${BRAND_BENEFITS.map(
            (b) => `
            <div class="benefit-card">
              <div class="benefit-num">${escapeHTML(b.num)}.</div>
              <h3>${escapeHTML(b.title)}</h3>
              <p>${escapeHTML(b.body)}</p>
            </div>
          `
          ).join('')}
        </div>
      </div>
    </section>
  `;
}

/* ==================== 9. CONTACT PAGE ==================== */
export function renderContactPage(query) {
  const params = new URLSearchParams(query || '');
  const inquiryItem = params.get('inquiry') || '';

  return `
    <section class="page-banner">
      <div class="container">
        <h1>Contact &amp; Bulk Inquiries</h1>
        <p>Connect regarding retail availability, master-case wholesale orders, or Selpak Professional dispensers.</p>
      </div>
    </section>

    <section class="section">
      <div class="container cart-layout">
        <div class="checkout-panel">
          <h2 style="font-size:20px;margin-bottom:8px;">Send an Inquiry (Demo Form)</h2>
          <p style="margin:0 0 20px;font-size:14px;color:var(--text-secondary);">
            Submit a local inquiry preview — no external message server is connected.
          </p>
          <form id="contact-demo-form" class="form-grid">
            <div class="form-field">
              <label class="form-label" for="ct-name">Your Name</label>
              <input id="ct-name" class="form-input" required placeholder="Full name" />
            </div>
            <div class="form-field">
              <label class="form-label" for="ct-phone">Phone / WhatsApp</label>
              <input id="ct-phone" class="form-input" required placeholder="+91 ..." />
            </div>
            <div class="form-field form-field-full">
              <label class="form-label" for="ct-subject">Product or Case Inquiry</label>
              <input id="ct-subject" class="form-input" required value="${escapeHTML(inquiryItem ? `Bulk Inquiry: ${inquiryItem}` : '')}" placeholder="e.g., Selpak Pro JRT Dispenser or Case Pricing" />
            </div>
            <div class="form-field form-field-full">
              <label class="form-label" for="ct-msg">Message</label>
              <textarea id="ct-msg" class="form-input" rows="4" required placeholder="Share estimated monthly quantity or delivery city..."></textarea>
            </div>
            <div class="form-field-full">
              <button type="submit" class="btn btn-primary btn-lg">Submit Demo Inquiry</button>
            </div>
          </form>
          <div id="contact-demo-status" style="margin-top:16px;" aria-live="polite"></div>
        </div>

        <aside class="summary-card">
          <span class="section-kicker">Catalogue Distribution Contact</span>
          <h2 style="font-size:20px;margin-bottom:12px;">${escapeHTML(STORE_CONFIG.distributor.name)}</h2>
          <p style="font-size:14px;color:var(--text-secondary);margin:0 0 14px;">
            Listed on Page 12 of the Selpak 2026 Product Catalogue for regional retail and commercial inquiries.
          </p>
          <div style="font-size:14px;display:flex;flex-direction:column;gap:10px;">
            <div><strong>City:</strong> ${escapeHTML(STORE_CONFIG.distributor.city)}</div>
            <div><strong>Phone:</strong> <span class="font-mono">${escapeHTML(STORE_CONFIG.distributor.phone)}</span></div>
            <div><strong>Hours:</strong> Mon – Sat, 9:30 AM – 6:30 PM IST</div>
          </div>
        </aside>
      </div>
    </section>
  `;
}

export function bindContactPage() {
  const form = document.getElementById('contact-demo-form');
  const statusEl = document.getElementById('contact-demo-status');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('ct-name').value.trim();
    const subject = document.getElementById('ct-subject').value.trim();
    if (!statusEl) return;
    statusEl.innerHTML = `
      <div style="padding:14px 16px;background:var(--success-bg);border:1px solid #a7f3d0;border-radius:var(--radius-md);color:var(--success);font-size:14px;">
        <strong>Demo Inquiry Recorded:</strong> Thank you, ${escapeHTML(name)}. Your preview inquiry for “${escapeHTML(subject)}” was simulated locally. For direct catalogue support, contact ${escapeHTML(STORE_CONFIG.distributor.name)} (${escapeHTML(STORE_CONFIG.distributor.phone)}).
      </div>
    `;
    form.reset();
  });
}

/* ==================== 10. FAQ PAGE ==================== */
export function renderFaqPage() {
  return `
    <section class="page-banner">
      <div class="container">
        <h1>Frequently Asked Questions</h1>
        <p>Answers regarding 2026 Catalogue pricing, promo bonus packs, case quantities, and simulated checkout.</p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="faq-list">
          ${FAQS.map(
            (item, idx) => `
            <div class="faq-item">
              <button
                type="button"
                class="faq-trigger"
                aria-expanded="${idx === 0 ? 'true' : 'false'}"
                aria-controls="faq-ans-${idx}"
              >
                <span>${escapeHTML(item.q)}</span>
                <span aria-hidden="true">${idx === 0 ? '−' : '+'}</span>
              </button>
              <div id="faq-ans-${idx}" class="faq-answer" ${idx === 0 ? '' : 'hidden'}>
                ${escapeHTML(item.a)}
              </div>
            </div>
          `
          ).join('')}
        </div>
      </div>
    </section>
  `;
}

export function bindFaqPage() {
  document.querySelectorAll('.faq-trigger').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('aria-controls');
      const answerEl = targetId ? document.getElementById(targetId) : null;
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
      const symbol = btn.querySelector('span[aria-hidden="true"]');
      if (symbol) symbol.textContent = expanded ? '+' : '−';
      if (answerEl) {
        answerEl.hidden = expanded;
      }
    });
  });
}
