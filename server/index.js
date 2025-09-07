import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;
const JWT_SECRET = 'your-secret-key-here';

// Middleware
app.use(cors());
app.use(express.json());

// Data storage paths
const usersPath = path.join(__dirname, 'data', 'users.json');
const itemsPath = path.join(__dirname, 'data', 'items.json');
const cartsPath = path.join(__dirname, 'data', 'carts.json');

// Initialize data files if they don't exist
const initDataFiles = () => {
  const dataDir = path.join(__dirname, 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir);
  }

  if (!fs.existsSync(usersPath)) {
    fs.writeFileSync(usersPath, JSON.stringify([]));
  }

  if (!fs.existsSync(itemsPath)) {
    const sampleItems = [
      {
        id: uuidv4(),
        name: 'Wireless Headphones',
        price: 99.99,
        category: 'Electronics',
        description: 'High-quality wireless headphones with noise cancellation',
        image: 'https://images.pexels.com/photos/3394650/pexels-photo-3394650.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2'
      },
      {
        id: uuidv4(),
        name: 'Smart Watch',
        price: 199.99,
        category: 'Electronics',
        description: 'Feature-rich smartwatch with health monitoring',
        image: 'https://images.pexels.com/photos/437037/pexels-photo-437037.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2'
      },
      {
        id: uuidv4(),
        name: 'Coffee Maker',
        price: 79.99,
        category: 'Appliances',
        description: 'Automatic drip coffee maker with timer',
        image: 'https://images.pexels.com/photos/324028/pexels-photo-324028.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2'
      },
      {
        id: uuidv4(),
        name: 'Running Shoes',
        price: 129.99,
        category: 'Sports',
        description: 'Comfortable running shoes for all terrains',
        image: 'https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2'
      },
      {
        id: uuidv4(),
        name: 'Laptop Bag',
        price: 49.99,
        category: 'Accessories',
        description: 'Durable laptop bag with multiple compartments',
        image: 'https://images.pexels.com/photos/2905238/pexels-photo-2905238.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2'
      },
      {
        id: uuidv4(),
        name: 'Bluetooth Speaker',
        price: 59.99,
        category: 'Electronics',
        description: 'Portable Bluetooth speaker with excellent sound quality',
        image: 'https://images.pexels.com/photos/3394651/pexels-photo-3394651.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2'
      }
    ];
    fs.writeFileSync(itemsPath, JSON.stringify(sampleItems));
  }

  if (!fs.existsSync(cartsPath)) {
    fs.writeFileSync(cartsPath, JSON.stringify([]));
  }
};

// Helper functions
const readData = (filePath) => {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
};

const writeData = (filePath, data) => {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
};

// JWT Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid token' });
    }
    req.user = user;
    next();
  });
};

// Initialize data
initDataFiles();

// Auth Routes
app.post('/api/signup', async (req, res) => {
  try {
    const { email, password, name } = req.body;
    const users = readData(usersPath);

    if (users.find(user => user.email === email)) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = {
      id: uuidv4(),
      email,
      password: hashedPassword,
      name
    };

    users.push(newUser);
    writeData(usersPath, users);

    const token = jwt.sign({ id: newUser.id, email }, JWT_SECRET);
    res.status(201).json({ token, user: { id: newUser.id, email, name } });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const users = readData(usersPath);

    const user = users.find(u => u.email === email);
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user.id, email }, JWT_SECRET);
    res.json({ token, user: { id: user.id, email, name: user.name } });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Items Routes
app.get('/api/items', (req, res) => {
  try {
    const items = readData(itemsPath);
    const { category, minPrice, maxPrice } = req.query;

    let filteredItems = items;

    if (category) {
      filteredItems = filteredItems.filter(item => 
        item.category.toLowerCase() === category.toLowerCase()
      );
    }

    if (minPrice) {
      filteredItems = filteredItems.filter(item => item.price >= parseFloat(minPrice));
    }

    if (maxPrice) {
      filteredItems = filteredItems.filter(item => item.price <= parseFloat(maxPrice));
    }

    res.json(filteredItems);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/items', authenticateToken, (req, res) => {
  try {
    const { name, price, category, description, image } = req.body;
    const items = readData(itemsPath);

    const newItem = {
      id: uuidv4(),
      name,
      price,
      category,
      description,
      image
    };

    items.push(newItem);
    writeData(itemsPath, items);

    res.status(201).json(newItem);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.put('/api/items/:id', authenticateToken, (req, res) => {
  try {
    const { id } = req.params;
    const { name, price, category, description, image } = req.body;
    const items = readData(itemsPath);

    const itemIndex = items.findIndex(item => item.id === id);
    if (itemIndex === -1) {
      return res.status(404).json({ message: 'Item not found' });
    }

    items[itemIndex] = { ...items[itemIndex], name, price, category, description, image };
    writeData(itemsPath, items);

    res.json(items[itemIndex]);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.delete('/api/items/:id', authenticateToken, (req, res) => {
  try {
    const { id } = req.params;
    const items = readData(itemsPath);

    const filteredItems = items.filter(item => item.id !== id);
    if (filteredItems.length === items.length) {
      return res.status(404).json({ message: 'Item not found' });
    }

    writeData(itemsPath, filteredItems);
    res.json({ message: 'Item deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Cart Routes
app.get('/api/cart', authenticateToken, (req, res) => {
  try {
    const carts = readData(cartsPath);
    const userCart = carts.find(cart => cart.userId === req.user.id);
    
    if (!userCart) {
      return res.json({ items: [] });
    }

    res.json(userCart);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/cart', authenticateToken, (req, res) => {
  try {
    const { itemId, quantity } = req.body;
    const carts = readData(cartsPath);
    const items = readData(itemsPath);

    const item = items.find(i => i.id === itemId);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    let cart = carts.find(c => c.userId === req.user.id);
    if (!cart) {
      cart = { userId: req.user.id, items: [] };
      carts.push(cart);
    }

    const existingItem = cart.items.find(i => i.itemId === itemId);
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.items.push({ itemId, quantity, item });
    }

    writeData(cartsPath, carts);
    res.json(cart);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.put('/api/cart/:itemId', authenticateToken, (req, res) => {
  try {
    const { itemId } = req.params;
    const { quantity } = req.body;
    const carts = readData(cartsPath);

    const cart = carts.find(c => c.userId === req.user.id);
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }

    const cartItem = cart.items.find(i => i.itemId === itemId);
    if (!cartItem) {
      return res.status(404).json({ message: 'Item not in cart' });
    }

    cartItem.quantity = quantity;
    writeData(cartsPath, carts);
    res.json(cart);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.delete('/api/cart/:itemId', authenticateToken, (req, res) => {
  try {
    const { itemId } = req.params;
    const carts = readData(cartsPath);

    const cart = carts.find(c => c.userId === req.user.id);
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }

    cart.items = cart.items.filter(i => i.itemId !== itemId);
    writeData(cartsPath, carts);
    res.json(cart);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});