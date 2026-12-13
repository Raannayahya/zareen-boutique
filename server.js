const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const express = require('express');
const multer = require('multer');

const {
  db,
  UPLOADS_DIR,
  verifyPassword,
  serializeProduct,
  serializeOrder,
} = require('./db');

const app = express();
const PORT = Number(process.env.PORT) || 8080;

const FREE_SHIPPING_THRESHOLD = 10000; // Free nationwide delivery above PKR 10,000
const STANDARD_SHIPPING_FEE = 250;     // PKR 250 standard COD shipping
const VALID_CATEGORIES = ['Lawn', 'Khaddar', 'Silk'];
const VALID_COLLECTIONS = ['Ready-to-Wear', 'Unstitched'];
const VALID_STATUSES = ['Pending', 'Confirmed', 'Dispatched', 'Delivered', 'Cancelled'];
const SESSION_COOKIE = 'zareen_admin_session';
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

/* ==========================================================================
   Persistent Session Signing Secret & Cookie Helpers
   ========================================================================== */

function loadSessionSecret() {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  const secretPath = path.join(__dirname, 'data', '.session_secret');
  if (fs.existsSync(secretPath)) {
    return fs.readFileSync(secretPath, 'utf8').trim();
  }
  const generated = crypto.randomBytes(32).toString('hex');
  fs.writeFileSync(secretPath, generated, { mode: 0o600 });
  return generated;
}

const SESSION_SECRET = loadSessionSecret();

function signToken(payload) {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyToken(token) {
  if (!token || !token.includes('.')) return null;
  const [data, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(data).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function parseCookies(cookieHeader) {
  const result = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    result[key] = decodeURIComponent(val);
  }
  return result;
}

function getAdminFromRequest(req) {
  const cookies = parseCookies(req.headers.cookie);
  const payload = verifyToken(cookies[SESSION_COOKIE]);
  if (!payload || !payload.adminId) return null;
  const admin = db
    .prepare('SELECT id, name, email FROM admins WHERE id = ?')
    .get(payload.adminId);
  return admin || null;
}

function requireAdmin(req, res, next) {
  const admin = getAdminFromRequest(req);
  if (!admin) {
    return res.status(401).json({ error: 'Admin login required.' });
  }
  req.admin = admin;
  next();
}

/* ==========================================================================
   Multer File Upload Configuration (Product Photos)
   ========================================================================== */

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '.jpg').toLowerCase();
    const safeExt = ['.jpg', '.jpeg', '.png', '.webp'].includes(ext) ? ext : '.jpg';
    cb(null, `product-${Date.now()}-${crypto.randomBytes(4).toString('hex')}${safeExt}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG, and WebP images are allowed.'));
    }
  },
});

/* ==========================================================================
   Middleware
   ========================================================================== */

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Protect server internals from static serving
const BLOCKED_PREFIXES = ['/data', '/node_modules', '/server.js', '/db.js', '/package.json', '/package-lock.json'];
app.use((req, res, next) => {
  const lower = req.path.toLowerCase();
  if (BLOCKED_PREFIXES.some((p) => lower === p || lower.startsWith(`${p}/`))) {
    return res.status(403).send('Forbidden');
  }
  next();
});

/* ==========================================================================
   Public Storefront API
   ========================================================================== */

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'ZAREEN Boutique API' });
});

app.get('/api/products', (req, res) => {
  try {
    const { collection, category, featured, search } = req.query;
    const conditions = [];
    const params = [];

    if (collection && VALID_COLLECTIONS.includes(collection)) {
      conditions.push('collection = ?');
      params.push(collection);
    }
    if (category && VALID_CATEGORIES.includes(category)) {
      conditions.push('category = ?');
      params.push(category);
    }
    if (featured === 'true') {
      conditions.push('featured = 1');
    }
    if (search && String(search).trim()) {
      const term = `%${String(search).trim().toLowerCase()}%`;
      conditions.push('(LOWER(name) LIKE ? OR LOWER(category) LIKE ? OR LOWER(details) LIKE ? OR LOWER(collection) LIKE ?)');
      params.push(term, term, term, term);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const rows = db
      .prepare(`SELECT * FROM products ${where} ORDER BY featured DESC, rowid ASC`)
      .all(...params);

    res.json({ products: rows.map(serializeProduct) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load products.', detail: err.message });
  }
});

app.post('/api/orders', (req, res) => {
  try {
    const {
      customerName,
      phone,
      email = '',
      city,
      address,
      notes = '',
      items,
    } = req.body || {};

    if (!customerName || String(customerName).trim().length < 2) {
      return res.status(400).json({ error: 'Please enter your full name.' });
    }
    const cleanPhone = String(phone || '').replace(/[^\d+ -]/g, '').trim();
    if (cleanPhone.replace(/\D/g, '').length < 10) {
      return res.status(400).json({ error: 'Please enter a valid Pakistani mobile number (e.g. 03075333840).' });
    }
    if (!city || String(city).trim().length < 2) {
      return res.status(400).json({ error: 'Please select or enter your city.' });
    }
    if (!address || String(address).trim().length < 6) {
      return res.status(400).json({ error: 'Please enter your complete delivery address.' });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Your shopping bag is empty.' });
    }

    const getProduct = db.prepare('SELECT * FROM products WHERE id = ?');
    const verifiedItems = [];
    let subtotal = 0;

    for (const entry of items) {
      const product = getProduct.get(String(entry.productId || entry.id || ''));
      if (!product) {
        return res.status(400).json({ error: `Product not found: ${entry.name || entry.productId}` });
      }
      if (!product.in_stock) {
        return res.status(400).json({ error: `"${product.name}" is currently out of stock.` });
      }
      const qty = Math.max(1, Math.min(20, parseInt(entry.quantity, 10) || 1));
      const size = product.collection === 'Ready-to-Wear'
        ? String(entry.size || 'M').slice(0, 12)
        : 'Unstitched';

      const lineTotal = Number(product.price) * qty;
      subtotal += lineTotal;

      verifiedItems.push({
        productId: product.id,
        name: product.name,
        category: product.category,
        collection: product.collection,
        size,
        price: Number(product.price),
        quantity: qty,
        lineTotal,
        image: product.image,
      });
    }

    const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
    const total = subtotal + shipping;

    const lastOrder = db.prepare('SELECT MAX(id) AS maxId FROM orders').get();
    const nextSeq = 1001 + Number(lastOrder?.maxId || 0);
    const orderNumber = `ZRN-${nextSeq}`;

    const info = db
      .prepare(`
        INSERT INTO orders (
          order_number, customer_name, phone, email, city, address, notes,
          payment_method, subtotal, shipping, total, items_json, status
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, 'Cash on Delivery', ?, ?, ?, ?, 'Pending')
      `)
      .run(
        orderNumber,
        String(customerName).trim(),
        cleanPhone,
        String(email).trim(),
        String(city).trim(),
        String(address).trim(),
        String(notes).trim(),
        subtotal,
        shipping,
        total,
        JSON.stringify(verifiedItems)
      );

    const saved = db.prepare('SELECT * FROM orders WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json({ order: serializeOrder(saved) });
  } catch (err) {
    res.status(500).json({ error: 'Could not place order. Please try again.', detail: err.message });
  }
});

app.get('/api/orders/track/:orderNumber', (req, res) => {
  const num = String(req.params.orderNumber || '').trim().toUpperCase();
  const row = db.prepare('SELECT * FROM orders WHERE UPPER(order_number) = ?').get(num);
  if (!row) {
    return res.status(404).json({ error: `Order "${num}" was not found.` });
  }
  const order = serializeOrder(row);
  res.json({
    order: {
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      city: order.city,
      paymentMethod: order.paymentMethod,
      subtotal: order.subtotal,
      shipping: order.shipping,
      total: order.total,
      status: order.status,
      items: order.items,
      createdAt: order.createdAt,
    },
  });
});

/* ==========================================================================
   Admin Authentication Routes
   ========================================================================== */

app.post('/api/admin/login', (req, res) => {
  const { email, password } = req.body || {};
  const cleanEmail = String(email || '').trim().toLowerCase();
  const admin = db.prepare('SELECT * FROM admins WHERE LOWER(email) = ?').get(cleanEmail);

  if (!admin || !verifyPassword(password, admin.password_hash)) {
    return res.status(401).json({ error: 'Invalid admin email or password.' });
  }

  const token = signToken({
    adminId: admin.id,
    email: admin.email,
    exp: Date.now() + SESSION_TTL_MS,
  });

  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE}=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`
  );

  res.json({ admin: { id: admin.id, name: admin.name, email: admin.email } });
});

app.post('/api/admin/logout', (_req, res) => {
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0`
  );
  res.json({ ok: true });
});

app.get('/api/admin/me', (req, res) => {
  const admin = getAdminFromRequest(req);
  if (!admin) {
    return res.status(401).json({ authenticated: false });
  }
  res.json({ authenticated: true, admin });
});

/* ==========================================================================
   Protected Admin Dashboard Routes (Stats, Orders, Products)
   ========================================================================== */

app.get('/api/admin/stats', requireAdmin, (_req, res) => {
  const orderStats = db
    .prepare(`
      SELECT
        COUNT(*) AS totalOrders,
        COALESCE(SUM(CASE WHEN status != 'Cancelled' THEN total ELSE 0 END), 0) AS totalRevenue,
        COALESCE(SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END), 0) AS pendingOrders
      FROM orders
    `)
    .get();

  const productStats = db
    .prepare(`
      SELECT
        COUNT(*) AS totalProducts,
        COALESCE(SUM(CASE WHEN in_stock = 0 THEN 1 ELSE 0 END), 0) AS outOfStockCount
      FROM products
    `)
    .get();

  res.json({
    totalRevenue: Number(orderStats.totalRevenue || 0),
    totalOrders: Number(orderStats.totalOrders || 0),
    pendingOrders: Number(orderStats.pendingOrders || 0),
    totalProducts: Number(productStats.totalProducts || 0),
    outOfStockCount: Number(productStats.outOfStockCount || 0),
  });
});

app.get('/api/admin/orders', requireAdmin, (req, res) => {
  const { status } = req.query;
  let rows;
  if (status && VALID_STATUSES.includes(status)) {
    rows = db.prepare('SELECT * FROM orders WHERE status = ? ORDER BY id DESC').all(status);
  } else {
    rows = db.prepare('SELECT * FROM orders ORDER BY id DESC').all();
  }
  res.json({ orders: rows.map(serializeOrder) });
});

app.patch('/api/admin/orders/:id/status', requireAdmin, (req, res) => {
  const orderId = Number(req.params.id);
  const { status } = req.body || {};

  if (!VALID_STATUSES.includes(status)) {
    return res.status(400).json({ error: `Invalid status. Allowed: ${VALID_STATUSES.join(', ')}` });
  }

  const existing = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
  if (!existing) {
    return res.status(404).json({ error: 'Order not found.' });
  }

  db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, orderId);
  const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
  res.json({ order: serializeOrder(updated) });
});

app.get('/api/admin/products', requireAdmin, (_req, res) => {
  const rows = db.prepare('SELECT * FROM products ORDER BY rowid DESC').all();
  res.json({ products: rows.map(serializeProduct) });
});

app.post('/api/admin/products', requireAdmin, upload.single('imageFile'), (req, res) => {
  try {
    const {
      name,
      price,
      category,
      collection,
      pieces = '',
      details = '',
      imageUrl = '',
      featured,
      inStock,
    } = req.body || {};

    if (!name || String(name).trim().length < 2) {
      return res.status(400).json({ error: 'Product name is required.' });
    }
    const numericPrice = Math.round(Number(price));
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      return res.status(400).json({ error: 'Please enter a valid price in PKR.' });
    }
    if (!VALID_CATEGORIES.includes(category)) {
      return res.status(400).json({ error: 'Category must be Lawn, Khaddar, or Silk.' });
    }
    if (!VALID_COLLECTIONS.includes(collection)) {
      return res.status(400).json({ error: 'Collection must be Ready-to-Wear or Unstitched.' });
    }

    let imagePath = req.file
      ? `uploads/${req.file.filename}`
      : String(imageUrl || '').trim();

    if (!imagePath) {
      imagePath = collection === 'Unstitched'
        ? 'images/unstitched-ivory-lawn.jpg'
        : 'images/ivory-lawn.jpg';
    }

    const prefix = collection === 'Unstitched' ? 'uns' : 'rtw';
    const id = `${prefix}-${Date.now().toString(36)}-${crypto.randomBytes(2).toString('hex')}`;
    const isFeatured = featured === true || featured === 'true' || featured === '1' || featured === 'on' ? 1 : 0;
    const isInStock = inStock === false || inStock === 'false' || inStock === '0' ? 0 : 1;
    const finalPieces = pieces || (collection === 'Unstitched' ? '3-Piece Unstitched' : '');

    db.prepare(`
      INSERT INTO products (id, name, price, category, collection, pieces, details, image, featured, in_stock)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      String(name).trim(),
      numericPrice,
      category,
      collection,
      String(finalPieces).trim(),
      String(details).trim(),
      imagePath,
      isFeatured,
      isInStock
    );

    const created = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    res.status(201).json({ product: serializeProduct(created) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create product.', detail: err.message });
  }
});

app.put('/api/admin/products/:id', requireAdmin, upload.single('imageFile'), (req, res) => {
  try {
    const productId = String(req.params.id);
    const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(productId);
    if (!existing) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    const body = req.body || {};
    const name = body.name !== undefined ? String(body.name).trim() : existing.name;
    const price = body.price !== undefined ? Math.round(Number(body.price)) : existing.price;
    const category = body.category !== undefined ? String(body.category) : existing.category;
    const collection = body.collection !== undefined ? String(body.collection) : existing.collection;
    const pieces = body.pieces !== undefined ? String(body.pieces).trim() : existing.pieces;
    const details = body.details !== undefined ? String(body.details).trim() : existing.details;
    const featured = body.featured !== undefined
      ? (body.featured === true || body.featured === 'true' || body.featured === '1' || body.featured === 'on' ? 1 : 0)
      : existing.featured;
    const inStock = body.inStock !== undefined
      ? (body.inStock === true || body.inStock === 'true' || body.inStock === '1' || body.inStock === 'on' ? 1 : 0)
      : existing.in_stock;

    let image = existing.image;
    if (req.file) {
      image = `uploads/${req.file.filename}`;
    } else if (body.imageUrl && String(body.imageUrl).trim()) {
      image = String(body.imageUrl).trim();
    }

    if (!name || !Number.isFinite(price) || price <= 0) {
      return res.status(400).json({ error: 'Valid name and price are required.' });
    }
    if (!VALID_CATEGORIES.includes(category) || !VALID_COLLECTIONS.includes(collection)) {
      return res.status(400).json({ error: 'Invalid category or collection.' });
    }

    db.prepare(`
      UPDATE products
      SET name = ?, price = ?, category = ?, collection = ?, pieces = ?, details = ?, image = ?, featured = ?, in_stock = ?
      WHERE id = ?
    `).run(name, price, category, collection, pieces, details, image, featured, inStock, productId);

    const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(productId);
    res.json({ product: serializeProduct(updated) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update product.', detail: err.message });
  }
});

app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
  const productId = String(req.params.id);
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(productId);
  if (!existing) {
    return res.status(404).json({ error: 'Product not found.' });
  }
  db.prepare('DELETE FROM products WHERE id = ?').run(productId);
  res.json({ deleted: true, id: productId });
});

/* ==========================================================================
   Static Storefront Files & Error Handler
   ========================================================================== */

app.use('/uploads', express.static(UPLOADS_DIR));
app.use(express.static(__dirname, { index: 'index.html' }));

app.use((err, _req, res, _next) => {
  if (err && err.message) {
    return res.status(400).json({ error: err.message });
  }
  res.status(500).json({ error: 'Internal server error.' });
});

app.listen(PORT, () => {
  console.log(`ZAREEN Boutique server running on http://localhost:${PORT}`);
});
