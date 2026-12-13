const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');

const DATA_DIR = path.join(__dirname, 'data');
const UPLOADS_DIR = path.join(__dirname, 'uploads');
const DB_PATH = path.join(DATA_DIR, 'zareen.db');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

/* ==========================================================================
   Password Hashing Helpers (scrypt + random salt)
   ========================================================================== */

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  const derived = crypto.scryptSync(String(password), salt, 64);
  const storedBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

/* ==========================================================================
   Schema Initialization
   ========================================================================== */

db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    price INTEGER NOT NULL,
    category TEXT NOT NULL,
    collection TEXT NOT NULL,
    pieces TEXT NOT NULL DEFAULT '',
    details TEXT NOT NULL DEFAULT '',
    image TEXT NOT NULL,
    featured INTEGER NOT NULL DEFAULT 0,
    in_stock INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_number TEXT UNIQUE NOT NULL,
    customer_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT NOT NULL DEFAULT '',
    city TEXT NOT NULL,
    address TEXT NOT NULL,
    notes TEXT NOT NULL DEFAULT '',
    payment_method TEXT NOT NULL DEFAULT 'Cash on Delivery',
    subtotal INTEGER NOT NULL,
    shipping INTEGER NOT NULL,
    total INTEGER NOT NULL,
    items_json TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Pending',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

/* ==========================================================================
   Initial Seed Data (18 ZAREEN Products + Default Admin)
   ========================================================================== */

const INITIAL_PRODUCTS = [
  {
    id: 'rtw-1',
    name: 'Ivory Chikankari 3-Piece',
    price: 4950,
    category: 'Lawn',
    collection: 'Ready-to-Wear',
    pieces: '',
    details: 'Stitched Shirt, Trouser & Sheer Chiffon Dupatta · Sizes XS–XL',
    image: 'images/ivory-lawn.jpg',
    featured: 1,
    in_stock: 1,
  },
  {
    id: 'rtw-2',
    name: 'Obsidian Gold Zari Ensemble',
    price: 11800,
    category: 'Silk',
    collection: 'Ready-to-Wear',
    pieces: '',
    details: 'Tailored Raw Silk Shirt, Cigarette Pants & Organza Dupatta · XS–XL',
    image: 'images/obsidian-silk.jpg',
    featured: 1,
    in_stock: 1,
  },
  {
    id: 'rtw-3',
    name: 'Sandstone Shawl 3-Piece',
    price: 6450,
    category: 'Khaddar',
    collection: 'Ready-to-Wear',
    pieces: '',
    details: 'Stitched Embroidered Khaddar Suit with Woven Winter Shawl · XS–XL',
    image: 'images/sandstone-khaddar.jpg',
    featured: 1,
    in_stock: 1,
  },
  {
    id: 'rtw-4',
    name: 'Noir Botanical Printed Suit',
    price: 4250,
    category: 'Lawn',
    collection: 'Ready-to-Wear',
    pieces: '',
    details: 'Ready-to-Wear Monochrome Printed Lawn & Voile Dupatta · XS–XL',
    image: 'images/noir-lawn.jpg',
    featured: 1,
    in_stock: 1,
  },
  {
    id: 'rtw-5',
    name: 'Champagne Raw Silk Formal',
    price: 12900,
    category: 'Silk',
    collection: 'Ready-to-Wear',
    pieces: '',
    details: 'Hand-Embroidered Champagne Raw Silk & Tissue Dupatta · XS–XL',
    image: 'images/champagne-silk.jpg',
    featured: 0,
    in_stock: 1,
  },
  {
    id: 'rtw-6',
    name: 'Charcoal Heritage Khaddar',
    price: 7200,
    category: 'Khaddar',
    collection: 'Ready-to-Wear',
    pieces: '',
    details: 'Stitched Charcoal Winter Khaddar with Bronze Border Shawl · XS–XL',
    image: 'images/charcoal-khaddar.jpg',
    featured: 0,
    in_stock: 1,
  },
  {
    id: 'uns-lawn-1',
    name: 'Ivory Embroidered Chikankari Set',
    price: 4450,
    category: 'Lawn',
    collection: 'Unstitched',
    pieces: '3-Piece Unstitched',
    details: 'Shirt 3m · Dyed Trouser 2.5m · Embroidered Chiffon Dupatta 2.5m',
    image: 'images/unstitched-ivory-lawn.jpg',
    featured: 0,
    in_stock: 1,
  },
  {
    id: 'uns-lawn-2',
    name: 'Noir Monochrome Floral Lawn Set',
    price: 3850,
    category: 'Lawn',
    collection: 'Unstitched',
    pieces: '3-Piece Unstitched',
    details: 'Printed Lawn Shirt 3m · Cambric Trouser 2.5m · Voile Dupatta 2.5m',
    image: 'images/unstitched-noir-lawn.jpg',
    featured: 0,
    in_stock: 1,
  },
  {
    id: 'uns-lawn-3',
    name: 'Pistachio Sage Embroidered Lawn',
    price: 4650,
    category: 'Lawn',
    collection: 'Unstitched',
    pieces: '3-Piece Unstitched',
    details: 'Embroidered Lawn Shirt 3m · Trouser 2.5m · Floral Chiffon Dupatta 2.5m',
    image: 'images/unstitched-sage-lawn.jpg',
    featured: 0,
    in_stock: 1,
  },
  {
    id: 'uns-lawn-4',
    name: 'Alabaster Pearl Jacquard Lawn',
    price: 5150,
    category: 'Lawn',
    collection: 'Unstitched',
    pieces: '3-Piece Unstitched',
    details: 'Woven Gold Jacquard Shirt 3m · Trouser 2.5m · Organza Dupatta 2.5m',
    image: 'images/unstitched-pearl-lawn.jpg',
    featured: 0,
    in_stock: 1,
  },
  {
    id: 'uns-khaddar-1',
    name: 'Sandstone Winter Shawl Khaddar',
    price: 5650,
    category: 'Khaddar',
    collection: 'Unstitched',
    pieces: '3-Piece Unstitched',
    details: 'Embroidered Khaddar Shirt 3m · Trouser 2.5m · Woven Shawl 2.5m',
    image: 'images/unstitched-sand-khaddar.jpg',
    featured: 0,
    in_stock: 1,
  },
  {
    id: 'uns-khaddar-2',
    name: 'Charcoal Bronze Heritage Khaddar',
    price: 6200,
    category: 'Khaddar',
    collection: 'Unstitched',
    pieces: '3-Piece Unstitched',
    details: 'Woven Khaddar Shirt 3m · Dyed Trouser 2.5m · Embroidered Shawl 2.5m',
    image: 'images/unstitched-charcoal-khaddar.jpg',
    featured: 0,
    in_stock: 1,
  },
  {
    id: 'uns-khaddar-3',
    name: 'Espresso Jacquard Shawl Khaddar',
    price: 6450,
    category: 'Khaddar',
    collection: 'Unstitched',
    pieces: '3-Piece Unstitched',
    details: 'Neckline Embroidered Khaddar 3m · Trouser 2.5m · Jacquard Shawl 2.5m',
    image: 'images/unstitched-espresso-khaddar.jpg',
    featured: 0,
    in_stock: 1,
  },
  {
    id: 'uns-khaddar-4',
    name: 'Oatmeal Ivory Heritage Khaddar',
    price: 5950,
    category: 'Khaddar',
    collection: 'Unstitched',
    pieces: '3-Piece Unstitched',
    details: 'Tonal Embroidered Khaddar 3m · Trouser 2.5m · Cashmere-Feel Shawl 2.5m',
    image: 'images/unstitched-oatmeal-khaddar.jpg',
    featured: 0,
    in_stock: 1,
  },
  {
    id: 'uns-silk-1',
    name: 'Obsidian Zari Raw Silk Fabric Set',
    price: 9850,
    category: 'Silk',
    collection: 'Unstitched',
    pieces: '3-Piece Unstitched',
    details: 'Raw Silk Shirt 3m · Silk Trouser 2.5m · Gold-Edged Organza Dupatta 2.5m',
    image: 'images/unstitched-obsidian-silk.jpg',
    featured: 0,
    in_stock: 1,
  },
  {
    id: 'uns-silk-2',
    name: 'Champagne Tissue Raw Silk Set',
    price: 10900,
    category: 'Silk',
    collection: 'Unstitched',
    pieces: '3-Piece Unstitched',
    details: 'Hand-Embroidered Silk Shirt 3m · Trouser 2.5m · Tissue Dupatta 2.5m',
    image: 'images/unstitched-champagne-silk.jpg',
    featured: 0,
    in_stock: 1,
  },
  {
    id: 'uns-silk-3',
    name: 'Forest Emerald Zari Raw Silk',
    price: 11200,
    category: 'Silk',
    collection: 'Unstitched',
    pieces: '3-Piece Unstitched',
    details: 'Pure Raw Silk Shirt 3m · Silk Trouser 2.5m · Zari Organza Dupatta 2.5m',
    image: 'images/unstitched-emerald-silk.jpg',
    featured: 0,
    in_stock: 1,
  },
  {
    id: 'uns-silk-4',
    name: 'Pearl Ivory Tilla Raw Silk Set',
    price: 11650,
    category: 'Silk',
    collection: 'Unstitched',
    pieces: '3-Piece Unstitched',
    details: 'Tilla Embroidered Silk Shirt 3m · Silk Trouser 2.5m · Gold Tissue Dupatta 2.5m',
    image: 'images/unstitched-ivory-silk.jpg',
    featured: 0,
    in_stock: 1,
  },
];

function seedDatabase() {
  const productCount = db.prepare('SELECT COUNT(*) AS count FROM products').get().count;
  if (productCount === 0) {
    const insertProduct = db.prepare(`
      INSERT INTO products (id, name, price, category, collection, pieces, details, image, featured, in_stock)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const item of INITIAL_PRODUCTS) {
      insertProduct.run(
        item.id,
        item.name,
        item.price,
        item.category,
        item.collection,
        item.pieces,
        item.details,
        item.image,
        item.featured,
        item.in_stock
      );
    }
  }

  const adminCount = db.prepare('SELECT COUNT(*) AS count FROM admins').get().count;
  if (adminCount === 0) {
    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@zareenatelier.pk').toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD || 'Zareen@2026';
    db.prepare('INSERT INTO admins (name, email, password_hash) VALUES (?, ?, ?)').run(
      'ZAREEN Admin',
      adminEmail,
      hashPassword(adminPassword)
    );
  }
}

seedDatabase();

function serializeProduct(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    price: Number(row.price),
    category: row.category,
    collection: row.collection,
    pieces: row.pieces || '',
    details: row.details || '',
    image: row.image,
    featured: Boolean(row.featured),
    inStock: Boolean(row.in_stock),
    createdAt: row.created_at,
  };
}

function serializeOrder(row) {
  if (!row) return null;
  let items = [];
  try {
    items = JSON.parse(row.items_json || '[]');
  } catch {
    items = [];
  }
  return {
    id: row.id,
    orderNumber: row.order_number,
    customerName: row.customer_name,
    phone: row.phone,
    email: row.email,
    city: row.city,
    address: row.address,
    notes: row.notes,
    paymentMethod: row.payment_method,
    subtotal: Number(row.subtotal),
    shipping: Number(row.shipping),
    total: Number(row.total),
    items,
    status: row.status,
    createdAt: row.created_at,
  };
}

module.exports = {
  db,
  UPLOADS_DIR,
  hashPassword,
  verifyPassword,
  serializeProduct,
  serializeOrder,
};
