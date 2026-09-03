import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import pool, { initDB } from './db.js';
import { verifyToken, requireRole } from './middleware/auth.js';
import {
  PRODUCTS,
  CATEGORIES,
  CURRENCIES,
  PROMO_CODES,
  LOOKBOOK_ITEMS,
  TESTIMONIALS,
  PRESS_LOGOS
} from './data/products.js';

const app = express();
const PORT = process.env.PORT || 5000;
const ALLOWED_ORIGINS = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',').map(o => o.trim())
  : ['http://localhost:5173'];

// Middleware
app.use(cors({ origin: ALLOWED_ORIGINS }));
app.use(express.json());

// Logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// --------------------------------------------------------------------------
// API Routes
// --------------------------------------------------------------------------

// 1. Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    brand: 'RADIANT WEARS',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// 2. Get Products (With Category, Search, Price, and Sort filters)
app.get('/api/products', (req, res) => {
  const { category, search, maxPrice, sort } = req.query;

  let result = [...PRODUCTS];

  // Category filter
  if (category && category !== 'all') {
    result = result.filter(p => p.category.toLowerCase() === category.toLowerCase());
  }

  // Search filter
  if (search) {
    const q = search.toLowerCase();
    result = result.filter(p => 
      p.name.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.tag.toLowerCase().includes(q)
    );
  }

  // Max price filter
  if (maxPrice) {
    const priceNum = parseFloat(maxPrice);
    if (!isNaN(priceNum)) {
      result = result.filter(p => p.price <= priceNum);
    }
  }

  // Sorting
  if (sort === 'price-low') {
    result.sort((a, b) => a.price - b.price);
  } else if (sort === 'price-high') {
    result.sort((a, b) => b.price - a.price);
  } else if (sort === 'rating') {
    result.sort((a, b) => b.rating - a.rating);
  } else if (sort === 'reviews') {
    result.sort((a, b) => b.reviewsCount - a.reviewsCount);
  }

  res.json({
    count: result.length,
    products: result
  });
});

// 3. Get Single Product
app.get('/api/products/:id', (req, res) => {
  const product = PRODUCTS.find(p => p.id === req.params.id);
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }
  res.json(product);
});

// 4. Categories & Currencies
app.get('/api/categories', (req, res) => {
  res.json(CATEGORIES);
});

app.get('/api/currencies', (req, res) => {
  res.json(CURRENCIES);
});

// 5. Lookbook & Reviews
app.get('/api/lookbook', (req, res) => {
  res.json(LOOKBOOK_ITEMS);
});

app.get('/api/reviews', (req, res) => {
  res.json({
    testimonials: TESTIMONIALS,
    press: PRESS_LOGOS
  });
});

// 6. Validate Promo Code
app.post('/api/promo/validate', (req, res) => {
  const { code } = req.body;
  if (!code) {
    return res.status(400).json({ valid: false, message: 'Promo code is required.' });
  }

  const cleanCode = code.trim().toUpperCase();
  const promo = PROMO_CODES[cleanCode];

  if (promo) {
    return res.json({
      valid: true,
      code: cleanCode,
      ...promo
    });
  } else {
    return res.status(404).json({
      valid: false,
      message: 'Invalid promo code.'
    });
  }
});

// 7. Checkout / Order Creation
app.post('/api/checkout', async (req, res) => {
  const { customer, items, shipping, payment, totals } = req.body;

  if (!items || !items.length) {
    return res.status(400).json({ error: 'Cart is empty.' });
  }

  const orderId = `RW-${Math.floor(100000 + Math.random() * 900000)}`;
  const newOrder = {
    orderId,
    customer: customer || {},
    items,
    shipping: shipping || { method: 'Express Insured Delivery' },
    payment: { method: payment?.method || 'card' },
    totals: totals || {},
    status: 'CONFIRMED',
    createdAt: new Date().toISOString(),
    estimatedDelivery: '2-4 Business Days'
  };

  await pool.query(
    `INSERT INTO orders (order_id, customer, items, shipping, payment, totals, status, estimated_delivery)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [
      newOrder.orderId,
      JSON.stringify(newOrder.customer),
      JSON.stringify(newOrder.items),
      JSON.stringify(newOrder.shipping),
      JSON.stringify(newOrder.payment),
      JSON.stringify(newOrder.totals),
      newOrder.status,
      newOrder.estimatedDelivery
    ]
  );

  console.log(`[Order Confirmed] Order ID: ${orderId} | Items: ${items.length}`);

  res.status(201).json({
    success: true,
    message: 'Order created and authorized successfully.',
    order: newOrder
  });
});

// 8. Newsletter Subscription
app.post('/api/newsletter', async (req, res) => {
  const { email } = req.body;
  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'Valid email address is required.' });
  }

  const clean = email.trim().toLowerCase();
  await pool.query(
    `INSERT INTO newsletter_subscribers (email) VALUES ($1) ON CONFLICT (email) DO NOTHING`,
    [clean]
  );

  res.status(200).json({
    success: true,
    message: 'Welcome to the Radiant VIP Atelier!',
    vipCode: process.env.PROMO_VIPGOLD_DISCOUNT ? 'VIPGOLD' : 'VIPGOLD',
    discountPercent: parseInt(process.env.PROMO_VIPGOLD_DISCOUNT) || 25
  });
});

// 9. Admin Stats & Orders (protected — admin JWT required)
app.get('/api/admin/stats', verifyToken, requireRole('admin'), async (req, res) => {
  const [ordersCount, subscribersCount, revenueResult] = await Promise.all([
    pool.query('SELECT COUNT(*) AS count FROM orders'),
    pool.query('SELECT COUNT(*) AS count FROM newsletter_subscribers'),
    pool.query(`SELECT COALESCE(SUM((totals->>'total')::numeric), 0) AS total FROM orders WHERE status = 'CONFIRMED'`),
  ]);

  const { PRODUCTS } = await import('./data/products.js');

  res.json({
    totalOrders:        parseInt(ordersCount.rows[0].count),
    totalSubscribers:   parseInt(subscribersCount.rows[0].count),
    totalProducts:      PRODUCTS.length,
    estimatedRevenue:   parseFloat(revenueResult.rows[0].total).toFixed(2),
  });
});

app.get('/api/admin/orders', verifyToken, requireRole('admin'), async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit) || 20, 100);
  const result = await pool.query(
    'SELECT order_id, customer, items, totals, status, created_at FROM orders ORDER BY created_at DESC LIMIT $1',
    [limit]
  );
  res.json({ orders: result.rows });
});

// 10. Admin Login — DB-backed, bcrypt verified, JWT issued
app.post('/api/admin/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required.' });
  }

  // 1. Look up user by email
  const result = await pool.query(
    'SELECT id, name, email, password_hash, role, is_active FROM users WHERE email = $1',
    [email.trim().toLowerCase()]
  );

  const user = result.rows[0];

  // 2. Use a constant-time compare even on "not found" to prevent timing attacks
  const dummyHash = '$2b$12$invalidsaltxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx';
  const hashToCompare = user ? user.password_hash : dummyHash;
  const passwordMatch = await bcrypt.compare(password, hashToCompare);

  // 3. Fail if user not found, password wrong, account inactive, or not admin
  if (!user || !passwordMatch || !user.is_active || user.role !== 'admin') {
    return res.status(401).json({ success: false, message: 'Invalid email or password.' });
  }

  // 4. Issue JWT — payload never contains password_hash
  const payload = { id: user.id, name: user.name, email: user.email, role: user.role };
  const token = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '8h'
  });

  return res.json({
    success: true,
    token,
    admin: { id: user.id, name: user.name, email: user.email, role: user.role }
  });
});

// Start Server with error handling
const startServer = async (port) => {
  await initDB();

  const server = app.listen(port, () => {
    console.log(`=============================================`);
    console.log(`  ✦ RADIANT WEARS ATELIER BACKEND API ✦`);
    console.log(`  Server running on http://localhost:${port}`);
    console.log(`  Health check at http://localhost:${port}/api/health`);
    console.log(`=============================================`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.warn(`[WARNING] Port ${port} is currently in use.`);
      const nextPort = Number(port) + 1;
      console.log(`Retrying on fallback port http://localhost:${nextPort}...`);
      startServer(nextPort);
    } else {
      console.error('Server error:', err);
    }
  });
};

startServer(PORT);

