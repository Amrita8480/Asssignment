// Authentication and CRUD routes
import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { User, Item } from './models.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'secret';

// Signup
router.post('/signup', async (req, res) => {
  console.log('Signup request body:', req.body);
  const { username, password } = req.body;
  try {
    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ username, password: hash });
    console.log('User created:', user);
    res.json({ message: 'User created' });
  } catch (e) {
    console.error('Signup error:', e);
    res.status(400).json({ error: 'User exists or other error' });
  }
});

// Login
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });
  if (!user) return res.status(400).json({ error: 'Invalid credentials' });
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(400).json({ error: 'Invalid credentials' });
  const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '1d' });
  res.json({ token });
});

// Auth middleware
function auth(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
}

// CRUD Items
router.get('/items', async (req, res) => {
  const { price, category } = req.query;
  let filter = {};
  if (price) filter.price = { $lte: price };
  if (category) filter.category = category;
  const items = await Item.find(filter);
  res.json(items);
});

router.post('/items', auth, async (req, res) => {
  const item = await Item.create(req.body);
  res.json(item);
});

router.put('/items/:id', auth, async (req, res) => {
  const item = await Item.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(item);
});

router.delete('/items/:id', auth, async (req, res) => {
  await Item.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

// Cart APIs
router.get('/cart', auth, async (req, res) => {
  const user = await User.findById(req.user.id).populate('cart.item');
  res.json(user.cart);
});

router.post('/cart', auth, async (req, res) => {
  const { itemId, quantity } = req.body;
  const user = await User.findById(req.user.id);
  const idx = user.cart.findIndex(c => c.item.equals(itemId));
  if (idx > -1) user.cart[idx].quantity += quantity;
  else user.cart.push({ item: itemId, quantity });
  await user.save();
  res.json(user.cart);
});

router.delete('/cart/:itemId', auth, async (req, res) => {
  const user = await User.findById(req.user.id);
  user.cart = user.cart.filter(c => !c.item.equals(req.params.itemId));
  await user.save();
  res.json(user.cart);
});

export default router;
