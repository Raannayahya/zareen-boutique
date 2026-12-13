/* ==========================================================================
   ZAREEN — Full-Stack Storefront Script (Live API, Cart, COD Checkout & WhatsApp)
   ========================================================================== */

const SITE_CONFIG = {
  brandName: 'ZAREEN',
  currency: 'PKR',
  whatsappNumber: '923075333840', // EDIT HERE: Your WhatsApp number (923XXXXXXXXX)
  desktopWhatsAppUrl: 'https://web.whatsapp.com/send',
  mobileWhatsAppUrl: 'https://wa.me',
  freeShippingThreshold: 10000,
  standardShippingFee: 250,
  cartStorageKey: 'zareen_cart_v1',
};

const RTW_SIZES = ['XS', 'S', 'M', 'L', 'XL'];

/* Static fallback catalog (used only if HTML is opened directly without server.js) */
const FALLBACK_CATALOG = [
  { id: 'rtw-1', name: 'Ivory Chikankari 3-Piece', price: 4950, category: 'Lawn', collection: 'Ready-to-Wear', pieces: '', details: 'Stitched Shirt, Trouser & Sheer Chiffon Dupatta · Sizes XS–XL', image: 'images/ivory-lawn.jpg', featured: true, inStock: true },
  { id: 'rtw-2', name: 'Obsidian Gold Zari Ensemble', price: 11800, category: 'Silk', collection: 'Ready-to-Wear', pieces: '', details: 'Tailored Raw Silk Shirt, Cigarette Pants & Organza Dupatta · XS–XL', image: 'images/obsidian-silk.jpg', featured: true, inStock: true },
  { id: 'rtw-3', name: 'Sandstone Shawl 3-Piece', price: 6450, category: 'Khaddar', collection: 'Ready-to-Wear', pieces: '', details: 'Stitched Embroidered Khaddar Suit with Woven Winter Shawl · XS–XL', image: 'images/sandstone-khaddar.jpg', featured: true, inStock: true },
  { id: 'rtw-4', name: 'Noir Botanical Printed Suit', price: 4250, category: 'Lawn', collection: 'Ready-to-Wear', pieces: '', details: 'Ready-to-Wear Monochrome Printed Lawn & Voile Dupatta · XS–XL', image: 'images/noir-lawn.jpg', featured: true, inStock: true },
  { id: 'rtw-5', name: 'Champagne Raw Silk Formal', price: 12900, category: 'Silk', collection: 'Ready-to-Wear', pieces: '', details: 'Hand-Embroidered Champagne Raw Silk & Tissue Dupatta · XS–XL', image: 'images/champagne-silk.jpg', featured: false, inStock: true },
  { id: 'rtw-6', name: 'Charcoal Heritage Khaddar', price: 7200, category: 'Khaddar', collection: 'Ready-to-Wear', pieces: '', details: 'Stitched Charcoal Winter Khaddar with Bronze Border Shawl · XS–XL', image: 'images/charcoal-khaddar.jpg', featured: false, inStock: true },
  { id: 'uns-lawn-1', name: 'Ivory Embroidered Chikankari Set', price: 4450, category: 'Lawn', collection: 'Unstitched', pieces: '3-Piece Unstitched', details: 'Shirt 3m · Dyed Trouser 2.5m · Embroidered Chiffon Dupatta 2.5m', image: 'images/unstitched-ivory-lawn.jpg', featured: false, inStock: true },
  { id: 'uns-lawn-2', name: 'Noir Monochrome Floral Lawn Set', price: 3850, category: 'Lawn', collection: 'Unstitched', pieces: '3-Piece Unstitched', details: 'Printed Lawn Shirt 3m · Cambric Trouser 2.5m · Voile Dupatta 2.5m', image: 'images/unstitched-noir-lawn.jpg', featured: false, inStock: true },
  { id: 'uns-lawn-3', name: 'Pistachio Sage Embroidered Lawn', price: 4650, category: 'Lawn', collection: 'Unstitched', pieces: '3-Piece Unstitched', details: 'Embroidered Lawn Shirt 3m · Trouser 2.5m · Floral Chiffon Dupatta 2.5m', image: 'images/unstitched-sage-lawn.jpg', featured: false, inStock: true },
  { id: 'uns-lawn-4', name: 'Alabaster Pearl Jacquard Lawn', price: 5150, category: 'Lawn', collection: 'Unstitched', pieces: '3-Piece Unstitched', details: 'Woven Gold Jacquard Shirt 3m · Trouser 2.5m · Organza Dupatta 2.5m', image: 'images/unstitched-pearl-lawn.jpg', featured: false, inStock: true },
  { id: 'uns-khaddar-1', name: 'Sandstone Winter Shawl Khaddar', price: 5650, category: 'Khaddar', collection: 'Unstitched', pieces: '3-Piece Unstitched', details: 'Embroidered Khaddar Shirt 3m · Trouser 2.5m · Woven Shawl 2.5m', image: 'images/unstitched-sand-khaddar.jpg', featured: false, inStock: true },
  { id: 'uns-khaddar-2', name: 'Charcoal Bronze Heritage Khaddar', price: 6200, category: 'Khaddar', collection: 'Unstitched', pieces: '3-Piece Unstitched', details: 'Woven Khaddar Shirt 3m · Dyed Trouser 2.5m · Embroidered Shawl 2.5m', image: 'images/unstitched-charcoal-khaddar.jpg', featured: false, inStock: true },
  { id: 'uns-khaddar-3', name: 'Espresso Jacquard Shawl Khaddar', price: 6450, category: 'Khaddar', collection: 'Unstitched', pieces: '3-Piece Unstitched', details: 'Neckline Embroidered Khaddar 3m · Trouser 2.5m · Jacquard Shawl 2.5m', image: 'images/unstitched-espresso-khaddar.jpg', featured: false, inStock: true },
  { id: 'uns-khaddar-4', name: 'Oatmeal Ivory Heritage Khaddar', price: 5950, category: 'Khaddar', collection: 'Unstitched', pieces: '3-Piece Unstitched', details: 'Tonal Embroidered Khaddar 3m · Trouser 2.5m · Cashmere-Feel Shawl 2.5m', image: 'images/unstitched-oatmeal-khaddar.jpg', featured: false, inStock: true },
  { id: 'uns-silk-1', name: 'Obsidian Zari Raw Silk Fabric Set', price: 9850, category: 'Silk', collection: 'Unstitched', pieces: '3-Piece Unstitched', details: 'Raw Silk Shirt 3m · Silk Trouser 2.5m · Gold-Edged Organza Dupatta 2.5m', image: 'images/unstitched-obsidian-silk.jpg', featured: false, inStock: true },
  { id: 'uns-silk-2', name: 'Champagne Tissue Raw Silk Set', price: 10900, category: 'Silk', collection: 'Unstitched', pieces: '3-Piece Unstitched', details: 'Hand-Embroidered Silk Shirt 3m · Trouser 2.5m · Tissue Dupatta 2.5m', image: 'images/unstitched-champagne-silk.jpg', featured: false, inStock: true },
  { id: 'uns-silk-3', name: 'Forest Emerald Zari Raw Silk', price: 11200, category: 'Silk', collection: 'Unstitched', pieces: '3-Piece Unstitched', details: 'Pure Raw Silk Shirt 3m · Silk Trouser 2.5m · Zari Organza Dupatta 2.5m', image: 'images/unstitched-emerald-silk.jpg', featured: false, inStock: true },
  { id: 'uns-silk-4', name: 'Pearl Ivory Tilla Raw Silk Set', price: 11650, category: 'Silk', collection: 'Unstitched', pieces: '3-Piece Unstitched', details: 'Tilla Embroidered Silk Shirt 3m · Silk Trouser 2.5m · Gold Tissue Dupatta 2.5m', image: 'images/unstitched-ivory-silk.jpg', featured: false, inStock: true },
];

let LIVE_CATALOG = [...FALLBACK_CATALOG];

/* ==========================================================================
   Utility & WhatsApp Helpers
   ========================================================================== */

function isMobileDevice() {
  return /Android|iPhone|iPad|iPod|IEMobile|Opera Mini/i.test(navigator.userAgent);
}

function normalizeWhatsAppNumber(rawNumber) {
  const digits = String(rawNumber || '').replace(/\D/g, '');
  if (digits.startsWith('0') && digits.length === 11) {
    return `92${digits.slice(1)}`;
  }
  return digits;
}

function buildWhatsAppApiUrl(message) {
  const phone = normalizeWhatsAppNumber(SITE_CONFIG.whatsappNumber);
  const encodedText = encodeURIComponent(message);
  if (isMobileDevice()) {
    return `${SITE_CONFIG.mobileWhatsAppUrl}/${phone}?text=${encodedText}`;
  }
  return `${SITE_CONFIG.desktopWhatsAppUrl}?phone=${phone}&text=${encodedText}`;
}

function formatPrice(amount) {
  return `${SITE_CONFIG.currency} ${Number(amount || 0).toLocaleString('en-PK')}`;
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildProductOrderLink(product, chosenSize) {
  const lines = [
    `Assalam-o-Alaikum ${SITE_CONFIG.brandName}!`,
    `I would like to place an order:`,
    `• Product: ${product.name}`,
    `• Collection: ${product.collection || 'Ready-to-Wear'}`,
    `• Fabric: ${product.category}`,
  ];
  if (chosenSize && product.collection === 'Ready-to-Wear') {
    lines.push(`• Size: ${chosenSize}`);
  } else if (product.pieces) {
    lines.push(`• Type: ${product.pieces}`);
  }
  if (product.details) {
    lines.push(`• Details: ${product.details}`);
  }
  lines.push(`• Price: ${formatPrice(product.price)}`);
  lines.push(`Please confirm availability and Cash on Delivery details.`);
  return buildWhatsAppApiUrl(lines.join('\n'));
}

function buildCartWhatsAppLink(cartItems) {
  const { subtotal, shipping, total } = calculateCartTotals(cartItems);
  const lines = [`Assalam-o-Alaikum ${SITE_CONFIG.brandName}!`, `I would like to order these items from my bag:`];
  cartItems.forEach((item, idx) => {
    lines.push(
      `${idx + 1}. ${item.name} (${item.size}) × ${item.quantity} — ${formatPrice(item.price * item.quantity)}`
    );
  });
  lines.push(`• Subtotal: ${formatPrice(subtotal)}`);
  lines.push(`• Delivery: ${shipping === 0 ? 'Free' : formatPrice(shipping)}`);
  lines.push(`• Total (COD): ${formatPrice(total)}`);
  return buildWhatsAppApiUrl(lines.join('\n'));
}

/* ==========================================================================
   Backend API Loader
   ========================================================================== */

async function loadCatalogFromApi() {
  try {
    const res = await fetch('/api/products', { headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (Array.isArray(data.products)) {
      LIVE_CATALOG = data.products;
      return LIVE_CATALOG;
    }
  } catch {
    // Graceful fallback when viewing static HTML offline
  }
  return LIVE_CATALOG;
}

/* ==========================================================================
   Persistent Shopping Cart (localStorage)
   ========================================================================== */

function getCart() {
  try {
    const raw = localStorage.getItem(SITE_CONFIG.cartStorageKey);
    const parsed = JSON.parse(raw || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCart(items) {
  localStorage.setItem(SITE_CONFIG.cartStorageKey, JSON.stringify(items));
  updateCartUI();
}

function calculateCartTotals(items) {
  const subtotal = items.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0);
  const shipping = subtotal === 0 ? 0 : subtotal >= SITE_CONFIG.freeShippingThreshold ? 0 : SITE_CONFIG.standardShippingFee;
  return {
    count: items.reduce((sum, item) => sum + Number(item.quantity), 0),
    subtotal,
    shipping,
    total: subtotal + shipping,
  };
}

function addToCart(productId, selectedSize) {
  const product = LIVE_CATALOG.find((p) => p.id === productId);
  if (!product || product.inStock === false) return;

  const size = product.collection === 'Ready-to-Wear' ? selectedSize || 'M' : 'Unstitched';
  const cart = getCart();
  const existing = cart.find((item) => item.productId === product.id && item.size === size);

  if (existing) {
    existing.quantity = Math.min(20, existing.quantity + 1);
  } else {
    cart.push({
      productId: product.id,
      name: product.name,
      price: Number(product.price),
      category: product.category,
      collection: product.collection,
      size,
      image: product.image,
      quantity: 1,
    });
  }

  saveCart(cart);
  showToast(`Added "${product.name}" (${size}) to your bag`);
}

function updateCartQuantity(productId, size, delta) {
  const cart = getCart();
  const idx = cart.findIndex((item) => item.productId === productId && item.size === size);
  if (idx === -1) return;

  cart[idx].quantity += delta;
  if (cart[idx].quantity <= 0) {
    cart.splice(idx, 1);
  } else {
    cart[idx].quantity = Math.min(20, cart[idx].quantity);
  }
  saveCart(cart);
}

function removeFromCart(productId, size) {
  const cart = getCart().filter((item) => !(item.productId === productId && item.size === size));
  saveCart(cart);
}

function clearCart() {
  saveCart([]);
}

/* ==========================================================================
   Toast & Slide-Over Cart Drawer
   ========================================================================== */

let toastTimer = null;

function showToast(message) {
  let toast = document.getElementById('site-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'site-toast';
    toast.className = 'site-toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2600);
}

function injectCartChrome() {
  // Inject Bag trigger button into navbar right before nav-toggle or at end of navbar
  const navbar = document.querySelector('.navbar');
  const navToggle = document.getElementById('nav-toggle');
  if (navbar && !document.getElementById('nav-cart-btn')) {
    const actionsWrap = document.createElement('div');
    actionsWrap.className = 'nav-actions';
    actionsWrap.innerHTML = `
      <a href="admin.html" class="nav-admin-link" title="Admin Panel">Admin</a>
      <button type="button" class="nav-cart-btn" id="nav-cart-btn" aria-label="Open shopping bag">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
          <line x1="3" y1="6" x2="21" y2="6"></line>
          <path d="M16 10a4 4 0 0 1-8 0"></path>
        </svg>
        <span class="nav-cart-btn__label">Bag</span>
        <span class="nav-cart-badge" id="nav-cart-count">0</span>
      </button>
    `;

    if (navToggle) {
      navbar.insertBefore(actionsWrap, navToggle);
    } else {
      navbar.appendChild(actionsWrap);
    }
  }

  // Inject slide-over Cart Drawer into body
  if (!document.getElementById('cart-drawer')) {
    const drawerMarkup = document.createElement('div');
    drawerMarkup.id = 'cart-drawer-root';
    drawerMarkup.innerHTML = `
      <div class="cart-backdrop" id="cart-backdrop" hidden></div>
      <aside class="cart-drawer" id="cart-drawer" aria-label="Shopping Bag" aria-hidden="true">
        <div class="cart-drawer__header">
          <div>
            <span class="eyebrow">ZAREEN Atelier</span>
            <h2 class="cart-drawer__title">Your Shopping Bag</h2>
          </div>
          <button type="button" class="cart-drawer__close" id="cart-close-btn" aria-label="Close shopping bag">&times;</button>
        </div>
        <div class="cart-shipping-note" id="cart-shipping-note"></div>
        <div class="cart-drawer__body" id="cart-drawer-items"></div>
        <div class="cart-drawer__footer" id="cart-drawer-footer"></div>
      </aside>
    `;
    document.body.appendChild(drawerMarkup);

    document.getElementById('nav-cart-btn')?.addEventListener('click', openCartDrawer);
    document.getElementById('cart-close-btn')?.addEventListener('click', closeCartDrawer);
    document.getElementById('cart-backdrop')?.addEventListener('click', closeCartDrawer);
  }
}

function openCartDrawer() {
  const drawer = document.getElementById('cart-drawer');
  const backdrop = document.getElementById('cart-backdrop');
  if (!drawer || !backdrop) return;
  backdrop.hidden = false;
  requestAnimationFrame(() => {
    drawer.classList.add('is-open');
    backdrop.classList.add('is-visible');
    drawer.setAttribute('aria-hidden', 'false');
  });
}

function closeCartDrawer() {
  const drawer = document.getElementById('cart-drawer');
  const backdrop = document.getElementById('cart-backdrop');
  if (!drawer || !backdrop) return;
  drawer.classList.remove('is-open');
  backdrop.classList.remove('is-visible');
  drawer.setAttribute('aria-hidden', 'true');
  setTimeout(() => {
    if (!drawer.classList.contains('is-open')) backdrop.hidden = true;
  }, 240);
}

function updateCartUI() {
  const cart = getCart();
  const totals = calculateCartTotals(cart);

  const countBadge = document.getElementById('nav-cart-count');
  if (countBadge) {
    countBadge.textContent = String(totals.count);
    countBadge.classList.toggle('has-items', totals.count > 0);
  }

  const shippingNote = document.getElementById('cart-shipping-note');
  const itemsEl = document.getElementById('cart-drawer-items');
  const footerEl = document.getElementById('cart-drawer-footer');

  if (shippingNote) {
    if (totals.subtotal === 0) {
      shippingNote.textContent = `Free nationwide delivery on orders above ${formatPrice(SITE_CONFIG.freeShippingThreshold)}.`;
    } else if (totals.shipping === 0) {
      shippingNote.innerHTML = `<strong>Free nationwide delivery unlocked</strong> on your order.`;
    } else {
      const remaining = SITE_CONFIG.freeShippingThreshold - totals.subtotal;
      shippingNote.innerHTML = `Add <strong>${formatPrice(remaining)}</strong> more for free nationwide delivery.`;
    }
  }

  if (itemsEl && footerEl) {
    if (cart.length === 0) {
      itemsEl.innerHTML = `
        <div class="cart-empty">
          <p class="cart-empty__title">Your bag is currently empty</p>
          <p class="cart-empty__desc">Explore our Ready-to-Wear and Unstitched collections to add pieces for Cash on Delivery.</p>
          <a href="ready-to-wear.html" class="btn btn--dark">Explore Ready-to-Wear</a>
        </div>
      `;
      footerEl.innerHTML = '';
    } else {
      itemsEl.innerHTML = cart
        .map(
          (item) => `
        <div class="cart-item">
          <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" class="cart-item__img" />
          <div class="cart-item__info">
            <p class="cart-item__cat">${escapeHtml(item.category)} &middot; ${escapeHtml(item.size)}</p>
            <h3 class="cart-item__name">${escapeHtml(item.name)}</h3>
            <p class="cart-item__price">${formatPrice(item.price)}</p>
            <div class="cart-item__controls">
              <div class="qty-control" aria-label="Quantity">
                <button type="button" class="qty-btn" data-cart-dec="${escapeHtml(item.productId)}" data-cart-size="${escapeHtml(item.size)}" aria-label="Decrease quantity">&minus;</button>
                <span class="qty-val">${item.quantity}</span>
                <button type="button" class="qty-btn" data-cart-inc="${escapeHtml(item.productId)}" data-cart-size="${escapeHtml(item.size)}" aria-label="Increase quantity">+</button>
              </div>
              <button type="button" class="cart-item__remove" data-cart-remove="${escapeHtml(item.productId)}" data-cart-size="${escapeHtml(item.size)}">Remove</button>
            </div>
          </div>
        </div>
      `
        )
        .join('');

      footerEl.innerHTML = `
        <div class="cart-summary-row">
          <span>Subtotal</span>
          <span>${formatPrice(totals.subtotal)}</span>
        </div>
        <div class="cart-summary-row">
          <span>Nationwide Delivery</span>
          <span>${totals.shipping === 0 ? 'Free' : formatPrice(totals.shipping)}</span>
        </div>
        <div class="cart-summary-row cart-summary-row--total">
          <span>Total (COD)</span>
          <span>${formatPrice(totals.total)}</span>
        </div>
        <div class="cart-footer-actions">
          <a href="checkout.html" class="btn btn--gold" id="cart-checkout-btn" style="width:100%;">Proceed to COD Checkout</a>
          <a href="${buildCartWhatsAppLink(cart)}" target="_blank" rel="noopener noreferrer" class="btn btn--whatsapp-outline" style="width:100%;">Order Bag on WhatsApp</a>
        </div>
      `;
    }
  }

  // Also refresh checkout summary if currently on checkout.html
  if (document.body.dataset.page === 'checkout') {
    renderCheckoutSummary();
  }
}

/* ==========================================================================
   Product Card Rendering (With Size Picker, Add to Bag & WhatsApp Order)
   ========================================================================== */

function createProductCard(product) {
  const article = document.createElement('article');
  article.className = 'product-card';
  article.dataset.category = product.category;
  article.dataset.productId = product.id;

  const isRtw = product.collection === 'Ready-to-Wear';
  const defaultSize = isRtw ? 'M' : 'Unstitched';
  const inStock = product.inStock !== false;

  const categoryLabel = product.pieces
    ? `${product.category} · ${product.pieces}`
    : `${product.category} · ${product.collection || 'Ready-to-Wear'}`;

  const detailsMarkup = product.details
    ? `<p class="product-card__meta">${escapeHtml(product.details)}</p>`
    : '';

  const sizePickerMarkup = isRtw
    ? `
      <div class="size-selector" role="group" aria-label="Select size for ${escapeHtml(product.name)}">
        ${RTW_SIZES.map(
          (sz) =>
            `<button type="button" class="size-pill ${sz === defaultSize ? 'is-selected' : ''}" data-size="${sz}" aria-pressed="${sz === defaultSize}">${sz}</button>`
        ).join('')}
      </div>
    `
    : '';

  const stockBadge = !inStock
    ? `<span class="stock-badge">Out of Stock</span>`
    : '';

  const whatsappUrl = buildProductOrderLink(product, defaultSize);

  article.innerHTML = `
    <div class="product-card__media">
      <img
        src="${escapeHtml(product.image)}"
        alt="${escapeHtml(product.name)} — ${escapeHtml(product.category)}"
        class="product-card__img"
        loading="lazy"
      />
      ${stockBadge}
    </div>
    <div class="product-card__body">
      <span class="product-card__category">${escapeHtml(categoryLabel)}</span>
      <h3 class="product-card__name">${escapeHtml(product.name)}</h3>
      ${detailsMarkup}
      <p class="product-card__price">${formatPrice(product.price)}</p>
      ${sizePickerMarkup}
      <div class="product-card__action product-card__actions-stack">
        <button
          type="button"
          class="btn btn--dark btn--add-bag"
          data-add-to-bag="${escapeHtml(product.id)}"
          data-selected-size="${defaultSize}"
          ${!inStock ? 'disabled' : ''}
        >
          ${inStock ? 'Add to Bag' : 'Out of Stock'}
        </button>
        <a
          href="${whatsappUrl}"
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn--whatsapp-outline"
          data-wa-product-link="${escapeHtml(product.id)}"
          aria-label="Order ${escapeHtml(product.name)} on WhatsApp"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
          </svg>
          <span>Order on WhatsApp</span>
        </a>
      </div>
    </div>
  `;

  return article;
}

/* ==========================================================================
   Navigation, Dropdown & Global Event Delegation
   ========================================================================== */

function initSharedUI() {
  const header = document.getElementById('site-header');
  const navToggle = document.getElementById('nav-toggle');
  const navLinks = document.getElementById('nav-links');
  const yearSpan = document.getElementById('current-year');

  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }

  injectCartChrome();
  updateCartUI();

  const generalChatUrl = buildWhatsAppApiUrl(
    `Assalam-o-Alaikum ${SITE_CONFIG.brandName}! I would like to inquire about your collection.`
  );
  document.querySelectorAll('[data-whatsapp-chat]').forEach((link) => {
    link.href = generalChatUrl;
  });

  if (header) {
    const onScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Dropdown trigger
  document.querySelectorAll('.nav-dropdown-trigger').forEach((trigger) => {
    const parent = trigger.closest('.nav-item--dropdown');
    if (!parent) return;
    trigger.addEventListener('click', (event) => {
      event.preventDefault();
      const isOpen = parent.classList.toggle('is-open');
      trigger.setAttribute('aria-expanded', String(isOpen));
    });
  });

  // Global delegated click handlers (Size pills, Add to Bag, Cart drawer controls, Dropdown outside click)
  document.addEventListener('click', (event) => {
    // 1. Size pill selection on product cards
    const sizeBtn = event.target.closest('.size-pill');
    if (sizeBtn) {
      const card = sizeBtn.closest('.product-card');
      if (!card) return;
      const chosen = sizeBtn.dataset.size;
      card.querySelectorAll('.size-pill').forEach((b) => {
        const active = b.dataset.size === chosen;
        b.classList.toggle('is-selected', active);
        b.setAttribute('aria-pressed', String(active));
      });
      const addBtn = card.querySelector('[data-add-to-bag]');
      if (addBtn) addBtn.dataset.selectedSize = chosen;

      const waLink = card.querySelector('[data-wa-product-link]');
      const prod = LIVE_CATALOG.find((p) => p.id === card.dataset.productId);
      if (waLink && prod) {
        waLink.href = buildProductOrderLink(prod, chosen);
      }
      return;
    }

    // 2. Add to Bag
    const addBtn = event.target.closest('[data-add-to-bag]');
    if (addBtn && !addBtn.disabled) {
      addToCart(addBtn.dataset.addToBag, addBtn.dataset.selectedSize);
      openCartDrawer();
      return;
    }

    // 3. Cart Drawer quantity / remove
    const incBtn = event.target.closest('[data-cart-inc]');
    if (incBtn) {
      updateCartQuantity(incBtn.dataset.cartInc, incBtn.dataset.cartSize, 1);
      return;
    }
    const decBtn = event.target.closest('[data-cart-dec]');
    if (decBtn) {
      updateCartQuantity(decBtn.dataset.cartDec, decBtn.dataset.cartSize, -1);
      return;
    }
    const remBtn = event.target.closest('[data-cart-remove]');
    if (remBtn) {
      removeFromCart(remBtn.dataset.cartRemove, remBtn.dataset.cartSize);
      return;
    }

    // 4. Close open nav dropdowns on outside click
    document.querySelectorAll('.nav-item--dropdown.is-open').forEach((item) => {
      if (!item.contains(event.target)) {
        item.classList.remove('is-open');
        const btn = item.querySelector('.nav-dropdown-trigger');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      }
    });
  });

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeCartDrawer();
      if (navLinks && navLinks.classList.contains('is-open')) {
        navLinks.classList.remove('is-open');
        navToggle?.setAttribute('aria-expanded', 'false');
      }
      document.querySelectorAll('.nav-item--dropdown.is-open').forEach((item) => {
        item.classList.remove('is-open');
        item.querySelector('.nav-dropdown-trigger')?.setAttribute('aria-expanded', 'false');
      });
    }
  });
}

/* ==========================================================================
   Home & Catalog Pages
   ========================================================================== */

function initHomePage() {
  const featuredGrid = document.getElementById('featured-grid');
  if (!featuredGrid) return;

  const featuredItems = LIVE_CATALOG.filter((item) => item.featured).slice(0, 4);
  const fragment = document.createDocumentFragment();
  featuredItems.forEach((product) => fragment.appendChild(createProductCard(product)));

  featuredGrid.innerHTML = '';
  featuredGrid.appendChild(fragment);
}

function initCatalogPage(catalogItems, unitSingular, unitPlural) {
  const grid = document.getElementById('products-grid');
  const filterContainer = document.getElementById('category-filters');
  const searchInput = document.getElementById('product-search');
  const searchClear = document.getElementById('search-clear');
  const resultsCount = document.getElementById('results-count');
  const emptyState = document.getElementById('empty-state');
  const resetBtn = document.getElementById('reset-filters-btn');

  if (!grid) return;

  const filterButtons = filterContainer
    ? Array.from(filterContainer.querySelectorAll('.filter-btn[data-category]'))
    : [];
  const validCategories = filterButtons.map((btn) => btn.dataset.category);

  const params = new URLSearchParams(window.location.search);
  const initialCategory = params.get('category');

  let activeCategory =
    validCategories.length > 0 && validCategories.includes(initialCategory)
      ? initialCategory
      : 'All';
  let searchQuery = '';

  function updateActiveButton() {
    filterButtons.forEach((btn) => {
      const isSelected = btn.dataset.category === activeCategory;
      btn.classList.toggle('is-active', isSelected);
      btn.setAttribute('aria-pressed', String(isSelected));
    });
  }

  function renderCatalog() {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    const filtered = catalogItems.filter((product) => {
      const matchesCategory =
        activeCategory === 'All' || product.category === activeCategory;
      const matchesSearch =
        !normalizedQuery ||
        product.name.toLowerCase().includes(normalizedQuery) ||
        product.category.toLowerCase().includes(normalizedQuery) ||
        (product.collection && product.collection.toLowerCase().includes(normalizedQuery)) ||
        (product.details && product.details.toLowerCase().includes(normalizedQuery));

      return matchesCategory && matchesSearch;
    });

    grid.innerHTML = '';

    if (filtered.length === 0) {
      grid.hidden = true;
      if (emptyState) emptyState.hidden = false;
    } else {
      grid.hidden = false;
      if (emptyState) emptyState.hidden = true;

      const fragment = document.createDocumentFragment();
      filtered.forEach((product) => fragment.appendChild(createProductCard(product)));
      grid.appendChild(fragment);
    }

    if (resultsCount) {
      const label = filtered.length === 1 ? unitSingular : unitPlural;
      resultsCount.textContent = `Showing ${filtered.length} ${label}`;
    }

    if (searchClear) {
      searchClear.hidden = searchQuery.length === 0;
    }
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.category;
      updateActiveButton();
      renderCatalog();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', (event) => {
      searchQuery = event.target.value;
      renderCatalog();
    });
  }

  if (searchClear && searchInput) {
    searchClear.addEventListener('click', () => {
      searchQuery = '';
      searchInput.value = '';
      renderCatalog();
      searchInput.focus();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      activeCategory = 'All';
      searchQuery = '';
      if (searchInput) searchInput.value = '';
      updateActiveButton();
      renderCatalog();
    });
  }

  updateActiveButton();
  renderCatalog();
}

/* ==========================================================================
   Checkout Page (Cash on Delivery + Order Tracking)
   ========================================================================== */

function renderCheckoutSummary() {
  const listEl = document.getElementById('checkout-items');
  const subtotalEl = document.getElementById('checkout-subtotal');
  const shippingEl = document.getElementById('checkout-shipping');
  const totalEl = document.getElementById('checkout-total');
  const submitBtn = document.getElementById('place-order-btn');

  if (!listEl) return;

  const cart = getCart();
  const totals = calculateCartTotals(cart);

  if (cart.length === 0) {
    listEl.innerHTML = `
      <div class="checkout-empty-note">
        <p>Your bag is empty. Add ensembles before placing a COD order.</p>
        <a href="ready-to-wear.html" class="text-link">Browse Collection &rarr;</a>
      </div>
    `;
    if (submitBtn) submitBtn.disabled = true;
  } else {
    listEl.innerHTML = cart
      .map(
        (item) => `
      <div class="checkout-item">
        <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" class="checkout-item__img" />
        <div class="checkout-item__details">
          <div class="checkout-item__name">${escapeHtml(item.name)}</div>
          <div class="checkout-item__meta">${escapeHtml(item.category)} &middot; ${escapeHtml(item.size)} &middot; Qty ${item.quantity}</div>
        </div>
        <div class="checkout-item__price">${formatPrice(item.price * item.quantity)}</div>
      </div>
    `
      )
      .join('');
    if (submitBtn) submitBtn.disabled = false;
  }

  if (subtotalEl) subtotalEl.textContent = formatPrice(totals.subtotal);
  if (shippingEl) shippingEl.textContent = totals.subtotal === 0 ? formatPrice(0) : totals.shipping === 0 ? 'Free' : formatPrice(totals.shipping);
  if (totalEl) totalEl.textContent = formatPrice(totals.total);
}

function initCheckoutPage() {
  renderCheckoutSummary();

  const form = document.getElementById('cod-checkout-form');
  const errorBox = document.getElementById('checkout-error');
  const submitBtn = document.getElementById('place-order-btn');
  const layoutEl = document.getElementById('checkout-layout');
  const receiptEl = document.getElementById('order-confirmation');

  if (form) {
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (errorBox) {
        errorBox.hidden = true;
        errorBox.textContent = '';
      }

      const cart = getCart();
      if (cart.length === 0) {
        if (errorBox) {
          errorBox.textContent = 'Your shopping bag is empty. Please add an item first.';
          errorBox.hidden = false;
        }
        return;
      }

      const payload = {
        customerName: document.getElementById('cod-name')?.value.trim(),
        phone: document.getElementById('cod-phone')?.value.trim(),
        email: document.getElementById('cod-email')?.value.trim(),
        city: document.getElementById('cod-city')?.value.trim(),
        address: document.getElementById('cod-address')?.value.trim(),
        notes: document.getElementById('cod-notes')?.value.trim(),
        items: cart.map((item) => ({
          productId: item.productId,
          size: item.size,
          quantity: item.quantity,
        })),
      };

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Placing Order...';
      }

      try {
        const res = await fetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || 'Could not place your order.');
        }

        const order = data.order;
        clearCart();

        if (layoutEl) layoutEl.hidden = true;
        if (receiptEl) {
          receiptEl.hidden = false;
          document.getElementById('receipt-order-number').textContent = order.orderNumber;
          document.getElementById('receipt-customer').textContent = `${order.customerName} · ${order.phone}`;
          document.getElementById('receipt-address').textContent = `${order.address}, ${order.city}`;
          document.getElementById('receipt-total').textContent = formatPrice(order.total);
          document.getElementById('receipt-items').innerHTML = order.items
            .map(
              (item) =>
                `<li><span>${escapeHtml(item.name)} (${escapeHtml(item.size)}) &times; ${item.quantity}</span><strong>${formatPrice(item.lineTotal)}</strong></li>`
            )
            .join('');

          const waConfirmLink = document.getElementById('receipt-wa-btn');
          if (waConfirmLink) {
            const msg = [
              `Assalam-o-Alaikum ${SITE_CONFIG.brandName}!`,
              `I just placed COD Order ${order.orderNumber}:`,
              `• Name: ${order.customerName}`,
              `• City: ${order.city}`,
              `• Total: ${formatPrice(order.total)}`,
              `Please confirm dispatch timeline.`,
            ].join('\n');
            waConfirmLink.href = buildWhatsAppApiUrl(msg);
          }

          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      } catch (err) {
        if (errorBox) {
          errorBox.textContent = err.message || 'Unable to reach server.';
          errorBox.hidden = false;
        }
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Place Cash on Delivery Order';
        }
      }
    });
  }

  // Order tracking lookup
  const trackForm = document.getElementById('track-order-form');
  const trackInput = document.getElementById('track-order-input');
  const trackResult = document.getElementById('track-order-result');

  if (trackForm && trackInput && trackResult) {
    trackForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const orderNum = trackInput.value.trim();
      if (!orderNum) return;

      trackResult.hidden = false;
      trackResult.innerHTML = `<p class="track-muted">Looking up ${escapeHtml(orderNum)}...</p>`;

      try {
        const res = await fetch(`/api/orders/track/${encodeURIComponent(orderNum)}`);
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Order not found.');
        }
        const o = data.order;
        trackResult.innerHTML = `
          <div class="track-card">
            <div class="track-card__head">
              <div>
                <span class="eyebrow">Order Status</span>
                <h3>${escapeHtml(o.orderNumber)}</h3>
              </div>
              <span class="status-badge status-badge--${o.status.toLowerCase()}">${escapeHtml(o.status)}</span>
            </div>
            <p class="track-card__meta">${escapeHtml(o.customerName)} &middot; ${escapeHtml(o.city)} &middot; ${escapeHtml(o.paymentMethod)} &middot; <strong>${formatPrice(o.total)}</strong></p>
            <ul class="track-card__items">
              ${o.items.map((it) => `<li>${escapeHtml(it.name)} (${escapeHtml(it.size)}) &times; ${it.quantity} — ${formatPrice(it.lineTotal)}</li>`).join('')}
            </ul>
          </div>
        `;
      } catch (err) {
        trackResult.innerHTML = `<p class="form-error" style="margin:0;">${escapeHtml(err.message)}</p>`;
      }
    });
  }
}

/* ==========================================================================
   Initialize
   ========================================================================== */

document.addEventListener('DOMContentLoaded', async () => {
  initSharedUI();

  const page = document.body.dataset.page;
  if (page === 'checkout') {
    await loadCatalogFromApi();
    initCheckoutPage();
    return;
  }

  await loadCatalogFromApi();

  if (page === 'home') {
    initHomePage();
  } else if (page === 'products') {
    initCatalogPage(LIVE_CATALOG, 'product', 'products');
  } else if (page === 'ready-to-wear') {
    initCatalogPage(
      LIVE_CATALOG.filter((item) => item.collection === 'Ready-to-Wear'),
      'ready-to-wear ensemble',
      'ready-to-wear ensembles'
    );
  } else if (page === 'unstitched') {
    initCatalogPage(
      LIVE_CATALOG.filter((item) => item.collection === 'Unstitched'),
      'unstitched set',
      'unstitched sets'
    );
  } else if (page === 'unstitched-lawn') {
    initCatalogPage(
      LIVE_CATALOG.filter((item) => item.collection === 'Unstitched' && item.category === 'Lawn'),
      'unstitched lawn set',
      'unstitched lawn sets'
    );
  } else if (page === 'unstitched-khaddar') {
    initCatalogPage(
      LIVE_CATALOG.filter((item) => item.collection === 'Unstitched' && item.category === 'Khaddar'),
      'unstitched khaddar set',
      'unstitched khaddar sets'
    );
  } else if (page === 'unstitched-silk') {
    initCatalogPage(
      LIVE_CATALOG.filter((item) => item.collection === 'Unstitched' && item.category === 'Silk'),
      'unstitched silk set',
      'unstitched silk sets'
    );
  }
});
