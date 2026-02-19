import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, 'data.json');

const app = express();
app.use(cors());
app.use(express.json());

// In-memory store with defaults
let items = [];
let history = [];

const DEFAULT_ITEMS = [
  { id: 1, name: 'Laptop', category: 'Electronics', quantity: 15, borrowed: 2, price: 1200, currency: 'FCFA', updatedAt: Date.now(), loans: [] },
  { id: 2, name: 'Office Chair', category: 'Furniture', quantity: 8, borrowed: 0, price: 350, currency: 'FCFA', updatedAt: Date.now(), loans: [] },
  { id: 3, name: 'Monitor', category: 'Electronics', quantity: 20, borrowed: 5, price: 400, currency: 'FCFA', updatedAt: Date.now(), loans: [] }
];

function loadData() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
      items = data.items || DEFAULT_ITEMS;
      history = data.history || [];
      console.log('Data loaded from', DATA_FILE);
    } else {
      items = DEFAULT_ITEMS;
      history = [];
      saveData();
    }
  } catch (e) {
    console.error('Failed to load data, using defaults', e);
    items = DEFAULT_ITEMS;
    history = [];
  }
}

function saveData() {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify({ items, history }, null, 2));
  } catch (e) {
    console.error('Failed to save data', e);
  }
}

// Initial load
loadData();

app.get('/api/items', (req, res) => {
  res.json({ items, history });
});

app.get('/', (req, res) => {
  res.send(`<html><body><h2>Mock Sync Server</h2><p>Listening on port ${port}</p><p>Endpoints: <a href="/api/items">/api/items</a>, POST /api/sync</p></body></html>`);
});

app.post('/api/sync', (req, res) => {
  const op = req.body;
  if (Array.isArray(op)) {
    op.forEach(o => handleOp(o));
    saveData();
    return res.json({ success: true });
  }

  const result = handleOp(op);
  if (result && result.conflict) {
    return res.json({ conflict: true, serverItem: result.serverItem });
  }

  saveData();
  return res.json({ success: true });
});

function handleOp(op) {
  try {
    const action = op.action || op;
    const { type, payload } = action;

    // Record history if provided or derived
    if (payload.type && type !== 'add' && type !== 'edit' && type !== 'delete') {
      // It's a transaction op
    }

    if (type === 'add') {
      items.push({ ...payload, updatedAt: Date.now() });
      return { success: true };
    }
    if (type === 'edit') {
      const serverItem = items.find(i => i.id === payload.itemId);
      if (!serverItem) return { success: true };

      Object.assign(serverItem, {
        name: payload.name,
        category: payload.category,
        price: payload.price,
        quantity: payload.quantity,
        updatedAt: Date.now()
      });
      return { success: true };
    }
    if (type === 'delete') {
      items = items.filter(i => i.id !== payload.itemId);
      return { success: true };
    }

    if (['buy', 'sell', 'borrow', 'return'].includes(type)) {
      const serverItem = items.find(i => i.id === payload.itemId);
      if (!serverItem) return { success: true };

      if (type === 'buy') serverItem.quantity += payload.quantity;
      if (type === 'sell') serverItem.quantity -= payload.quantity;
      if (type === 'borrow') {
        serverItem.borrowed = (serverItem.borrowed || 0) + payload.quantity;
        const loan = {
          id: Date.now() + Math.random(),
          borrowerName: payload.borrowerName || 'Unknown',
          dateBorrowed: payload.dateBorrowed || new Date().toISOString(),
          quantity: payload.quantity,
          debt: payload.debt || 0,
          paid: false
        };
        serverItem.loans = [...(serverItem.loans || []), loan];
      }
      if (type === 'return') serverItem.borrowed = (serverItem.borrowed || 0) - payload.quantity;

      serverItem.updatedAt = Date.now();

      // Add to server-side history
      history.push({
        id: Date.now() + Math.random(),
        ...payload,
        date: payload.date || new Date().toISOString()
      });

      return { success: true };
    }
    return { success: true };
  } catch (e) {
    console.error('op handling failed', e);
    return { success: false };
  }
}

const port = process.env.PORT || 4000;
app.listen(port, '127.0.0.1', () => console.log(`Mock sync server listening on http://127.0.0.1:${port}`));
