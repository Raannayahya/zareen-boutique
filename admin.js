/* ==========================================================================
   ZAREEN — Admin Panel Client Script (Orders, Products CRUD & Auth)
   ========================================================================== */

const ADMIN_STATE = {
  tab: 'orders',
  orders: [],
  products: [],
  statusFilter: '',
  productQuery: '',
};

const ORDER_STATUSES = ['Pending', 'Confirmed', 'Dispatched', 'Delivered', 'Cancelled'];

function formatPKR(n) {
  return `PKR ${Number(n || 0).toLocaleString('en-PK')}`;
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatCustomerWhatsApp(phone, orderNumber, status) {
  let digits = String(phone || '').replace(/\D/g, '');
  if (digits.startsWith('0') && digits.length === 11) digits = `92${digits.slice(1)}`;
  const msg = `Assalam-o-Alaikum! Update from ZAREEN Atelier regarding your COD Order ${orderNumber}: Current status is ${status}.`;
  return `https://web.whatsapp.com/send?phone=${digits}&text=${encodeURIComponent(msg)}`;
}

let adminToastTimer = null;
function showAdminToast(message) {
  let toast = document.getElementById('site-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'site-toast';
    toast.className = 'site-toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(adminToastTimer);
  adminToastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2500);
}

/* ==========================================================================
   Authentication Flow
   ========================================================================== */

async function checkSession() {
  try {
    const res = await fetch('/api/admin/me');
    if (res.ok) {
      showDashboard();
      await refreshAllData();
      return;
    }
  } catch {
    // Ignore network error, show login
  }
  showLogin();
}

function showLogin() {
  document.getElementById('admin-login-section').hidden = false;
  document.getElementById('admin-dashboard').hidden = true;
  document.getElementById('admin-logout-btn').hidden = true;
}

function showDashboard() {
  document.getElementById('admin-login-section').hidden = true;
  document.getElementById('admin-dashboard').hidden = false;
  document.getElementById('admin-logout-btn').hidden = false;
}

async function handleLogin(event) {
  event.preventDefault();
  const errorEl = document.getElementById('admin-login-error');
  const submitBtn = document.getElementById('admin-login-submit');
  errorEl.hidden = true;

  const email = document.getElementById('admin-email').value.trim();
  const password = document.getElementById('admin-password').value;

  submitBtn.disabled = true;
  submitBtn.textContent = 'Signing In...';

  try {
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Login failed.');

    showDashboard();
    await refreshAllData();
  } catch (err) {
    errorEl.textContent = err.message;
    errorEl.hidden = false;
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Sign In to Dashboard';
  }
}

async function handleLogout() {
  await fetch('/api/admin/logout', { method: 'POST' });
  showLogin();
}

/* ==========================================================================
   Data Fetching (Stats, Orders, Products)
   ========================================================================== */

async function refreshAllData() {
  await Promise.all([loadStats(), loadOrders(), loadProducts()]);
}

async function loadStats() {
  const res = await fetch('/api/admin/stats');
  if (res.status === 401) return showLogin();
  const stats = await res.json();
  document.getElementById('stat-revenue').textContent = formatPKR(stats.totalRevenue);
  document.getElementById('stat-orders').textContent = String(stats.totalOrders);
  document.getElementById('stat-pending').textContent = String(stats.pendingOrders);
  document.getElementById('stat-products').textContent =
    stats.outOfStockCount > 0
      ? `${stats.totalProducts} (${stats.outOfStockCount} out)`
      : String(stats.totalProducts);
}

async function loadOrders() {
  const query = ADMIN_STATE.statusFilter
    ? `?status=${encodeURIComponent(ADMIN_STATE.statusFilter)}`
    : '';
  const res = await fetch(`/api/admin/orders${query}`);
  if (res.status === 401) return showLogin();
  const data = await res.json();
  ADMIN_STATE.orders = data.orders || [];
  renderOrdersTable();
}

async function loadProducts() {
  const res = await fetch('/api/admin/products');
  if (res.status === 401) return showLogin();
  const data = await res.json();
  ADMIN_STATE.products = data.products || [];
  renderProductsTable();
}

/* ==========================================================================
   Rendering Tables
   ========================================================================== */

function renderOrdersTable() {
  const tbody = document.getElementById('admin-orders-tbody');
  if (!tbody) return;

  if (ADMIN_STATE.orders.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:2.5rem;color:var(--color-muted);">No Cash on Delivery orders yet. Orders placed via Checkout will appear here instantly.</td></tr>`;
    return;
  }

  tbody.innerHTML = ADMIN_STATE.orders
    .map((order) => {
      const itemsHtml = order.items
        .map(
          (item) =>
            `<div style="margin-bottom:4px;"><strong>${escapeHtml(item.name)}</strong> <span style="color:var(--color-muted);">(${escapeHtml(item.size)} &times; ${item.quantity})</span></div>`
        )
        .join('');

      const options = ORDER_STATUSES.map(
        (st) => `<option value="${st}" ${order.status === st ? 'selected' : ''}>${st}</option>`
      ).join('');

      return `
        <tr>
          <td>
            <strong>${escapeHtml(order.orderNumber)}</strong>
            <div style="font-size:0.75rem;color:var(--color-muted);margin-top:4px;">${escapeHtml(order.createdAt)}</div>
          </td>
          <td>
            <strong>${escapeHtml(order.customerName)}</strong>
            <div style="font-size:0.8rem;margin-top:3px;">${escapeHtml(order.phone)}</div>
            <a href="${formatCustomerWhatsApp(order.phone, order.orderNumber, order.status)}" target="_blank" rel="noopener noreferrer" style="font-size:0.72rem;color:var(--color-gold-dark);text-decoration:underline;">Message on WhatsApp</a>
          </td>
          <td>
            <strong>${escapeHtml(order.city)}</strong>
            <div style="font-size:0.8rem;color:var(--color-charcoal);max-width:220px;">${escapeHtml(order.address)}</div>
            ${order.notes ? `<div style="font-size:0.75rem;color:var(--color-muted);margin-top:3px;">Note: ${escapeHtml(order.notes)}</div>` : ''}
          </td>
          <td>${itemsHtml}</td>
          <td>
            <strong>${formatPKR(order.total)}</strong>
            <div style="font-size:0.74rem;color:var(--color-muted);">COD &middot; Ship ${order.shipping === 0 ? 'Free' : formatPKR(order.shipping)}</div>
          </td>
          <td>
            <div style="margin-bottom:6px;">
              <span class="status-badge status-badge--${order.status.toLowerCase()}">${escapeHtml(order.status)}</span>
            </div>
            <select class="admin-status-select" data-order-status-id="${order.id}" aria-label="Change status for ${escapeHtml(order.orderNumber)}">
              ${options}
            </select>
          </td>
        </tr>
      `;
    })
    .join('');
}

function renderProductsTable() {
  const tbody = document.getElementById('admin-products-tbody');
  if (!tbody) return;

  const q = ADMIN_STATE.productQuery.trim().toLowerCase();
  const list = ADMIN_STATE.products.filter(
    (p) =>
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.collection.toLowerCase().includes(q)
  );

  if (list.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:2rem;color:var(--color-muted);">No products match your search.</td></tr>`;
    return;
  }

  tbody.innerHTML = list
    .map(
      (p) => `
      <tr>
        <td><img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" class="admin-thumb" /></td>
        <td>
          <strong>${escapeHtml(p.name)}</strong>
          ${p.featured ? `<span class="status-badge status-badge--confirmed" style="margin-left:6px;">Featured</span>` : ''}
          <div style="font-size:0.78rem;color:var(--color-muted);max-width:260px;margin-top:3px;">${escapeHtml(p.details)}</div>
        </td>
        <td>
          <strong>${escapeHtml(p.collection)}</strong>
          <div style="font-size:0.78rem;color:var(--color-gold-dark);">${escapeHtml(p.category)}</div>
        </td>
        <td style="font-variant-numeric:tabular-nums;"><strong>${formatPKR(p.price)}</strong></td>
        <td>
          <button type="button" class="status-badge ${p.inStock ? 'status-badge--delivered' : 'status-badge--cancelled'}" data-toggle-stock="${escapeHtml(p.id)}" title="Click to toggle stock">
            ${p.inStock ? 'In Stock' : 'Out of Stock'}
          </button>
        </td>
        <td>
          <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
            <button type="button" class="filter-btn" style="padding:0.4rem 0.7rem;font-size:0.7rem;" data-edit-product="${escapeHtml(p.id)}">Edit</button>
            <button type="button" class="filter-btn" style="padding:0.4rem 0.7rem;font-size:0.7rem;color:#9c2b2b;" data-delete-product="${escapeHtml(p.id)}">Delete</button>
          </div>
        </td>
      </tr>
    `
    )
    .join('');
}

/* ==========================================================================
   Product Modal (Add & Edit)
   ========================================================================== */

function openProductModal(product) {
  const modal = document.getElementById('product-modal');
  const title = document.getElementById('product-modal-title');
  const errBox = document.getElementById('product-form-error');
  errBox.hidden = true;
  document.getElementById('prod-image-file').value = '';

  if (product) {
    title.textContent = 'Edit Product';
    document.getElementById('edit-product-id').value = product.id;
    document.getElementById('prod-name').value = product.name;
    document.getElementById('prod-price').value = product.price;
    document.getElementById('prod-collection').value = product.collection;
    document.getElementById('prod-category').value = product.category;
    document.getElementById('prod-pieces').value = product.pieces || '';
    document.getElementById('prod-details').value = product.details || '';
    document.getElementById('prod-image-url').value = product.image || '';
    document.getElementById('prod-featured').checked = Boolean(product.featured);
    document.getElementById('prod-instock').checked = Boolean(product.inStock);
  } else {
    title.textContent = 'Add New Product';
    document.getElementById('edit-product-id').value = '';
    document.getElementById('product-editor-form').reset();
    document.getElementById('prod-instock').checked = true;
  }

  modal.hidden = false;
}

function closeProductModal() {
  document.getElementById('product-modal').hidden = true;
}

async function handleSaveProduct(event) {
  event.preventDefault();
  const errBox = document.getElementById('product-form-error');
  const saveBtn = document.getElementById('save-product-btn');
  errBox.hidden = true;

  const id = document.getElementById('edit-product-id').value;
  const formData = new FormData();
  formData.append('name', document.getElementById('prod-name').value.trim());
  formData.append('price', document.getElementById('prod-price').value);
  formData.append('collection', document.getElementById('prod-collection').value);
  formData.append('category', document.getElementById('prod-category').value);
  formData.append('pieces', document.getElementById('prod-pieces').value.trim());
  formData.append('details', document.getElementById('prod-details').value.trim());
  formData.append('imageUrl', document.getElementById('prod-image-url').value.trim());
  formData.append('featured', String(document.getElementById('prod-featured').checked));
  formData.append('inStock', String(document.getElementById('prod-instock').checked));

  const fileInput = document.getElementById('prod-image-file');
  if (fileInput.files && fileInput.files[0]) {
    formData.append('imageFile', fileInput.files[0]);
  }

  saveBtn.disabled = true;
  saveBtn.textContent = 'Saving...';

  try {
    const url = id ? `/api/admin/products/${encodeURIComponent(id)}` : '/api/admin/products';
    const method = id ? 'PUT' : 'POST';
    const res = await fetch(url, { method, body: formData });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Could not save product.');

    closeProductModal();
    showAdminToast(id ? 'Product updated successfully' : 'New product added to store');
    await Promise.all([loadProducts(), loadStats()]);
  } catch (err) {
    errBox.textContent = err.message;
    errBox.hidden = false;
  } finally {
    saveBtn.disabled = false;
    saveBtn.textContent = 'Save Product';
  }
}

/* ==========================================================================
   Event Wiring
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('admin-login-form').addEventListener('submit', handleLogin);
  document.getElementById('admin-logout-btn').addEventListener('click', handleLogout);

  // Tab switching
  document.querySelectorAll('[data-admin-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ADMIN_STATE.tab = btn.dataset.adminTab;
      document.querySelectorAll('[data-admin-tab]').forEach((b) =>
        b.classList.toggle('is-active', b.dataset.adminTab === ADMIN_STATE.tab)
      );
      document.getElementById('panel-orders').hidden = ADMIN_STATE.tab !== 'orders';
      document.getElementById('panel-products').hidden = ADMIN_STATE.tab !== 'products';
      document.getElementById('orders-filter-wrap').hidden = ADMIN_STATE.tab !== 'orders';
      document.getElementById('products-search-wrap').hidden = ADMIN_STATE.tab !== 'products';
    });
  });

  // Order status filter
  document.getElementById('admin-order-status-filter').addEventListener('change', (e) => {
    ADMIN_STATE.statusFilter = e.target.value;
    loadOrders();
  });

  // Product search
  document.getElementById('admin-product-search').addEventListener('input', (e) => {
    ADMIN_STATE.productQuery = e.target.value;
    renderProductsTable();
  });

  // Modal controls
  document.getElementById('open-add-product-btn').addEventListener('click', () => openProductModal(null));
  document.getElementById('close-product-modal').addEventListener('click', closeProductModal);
  document.getElementById('cancel-product-modal').addEventListener('click', closeProductModal);
  document.getElementById('product-editor-form').addEventListener('submit', handleSaveProduct);

  // Order status change handler
  document.addEventListener('change', async (e) => {
    const sel = e.target.closest('[data-order-status-id]');
    if (!sel) return;
    const orderId = sel.dataset.orderStatusId;
    const status = sel.value;
    try {
      const res = await fetch(`/api/admin/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error('Failed to update status');
      showAdminToast(`Order status updated to ${status}`);
      await Promise.all([loadOrders(), loadStats()]);
    } catch (err) {
      showAdminToast(err.message);
    }
  });

  // Product table actions (toggle stock, edit, delete)
  document.addEventListener('click', async (e) => {
    const toggleBtn = e.target.closest('[data-toggle-stock]');
    if (toggleBtn) {
      const prod = ADMIN_STATE.products.find((p) => p.id === toggleBtn.dataset.toggleStock);
      if (!prod) return;
      const res = await fetch(`/api/admin/products/${encodeURIComponent(prod.id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ inStock: !prod.inStock }),
      });
      if (res.ok) {
        showAdminToast(`${prod.name} marked ${!prod.inStock ? 'In Stock' : 'Out of Stock'}`);
        await Promise.all([loadProducts(), loadStats()]);
      }
      return;
    }

    const editBtn = e.target.closest('[data-edit-product]');
    if (editBtn) {
      const prod = ADMIN_STATE.products.find((p) => p.id === editBtn.dataset.editProduct);
      if (prod) openProductModal(prod);
      return;
    }

    const delBtn = e.target.closest('[data-delete-product]');
    if (delBtn) {
      const prod = ADMIN_STATE.products.find((p) => p.id === delBtn.dataset.deleteProduct);
      if (!prod) return;
      if (!confirm(`Delete "${prod.name}" from catalog?`)) return;
      const res = await fetch(`/api/admin/products/${encodeURIComponent(prod.id)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        showAdminToast(`Deleted "${prod.name}"`);
        await Promise.all([loadProducts(), loadStats()]);
      }
    }
  });

  checkSession();
});
