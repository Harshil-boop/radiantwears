import express from 'express';
import cors from 'cors';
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

// Middleware
app.use(cors());
app.use(express.json());

// In-Memory Database for Subscriptions and Orders
const orders = [];
const newsletterSubscribers = new Set();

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
      message: 'Invalid promo code. Try "RADIANT15" for 15% off.'
    });
  }
});

// 7. Checkout / Order Creation
app.post('/api/checkout', (req, res) => {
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

  orders.push(newOrder);

  console.log(`[Order Confirmed] Order ID: ${orderId} | Items: ${items.length}`);

  res.status(201).json({
    success: true,
    message: 'Order created and authorized successfully.',
    order: newOrder
  });
});

// 8. Newsletter Subscription
app.post('/api/newsletter', (req, res) => {
  const { email } = req.body;
  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'Valid email address is required.' });
  }

  newsletterSubscribers.add(email.trim().toLowerCase());

  res.status(200).json({
    success: true,
    message: 'Welcome to the Radiant VIP Atelier!',
    vipCode: 'VIPGOLD',
    discountPercent: 25
  });
});

// Start Server with error handling
const startServer = (port) => {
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

