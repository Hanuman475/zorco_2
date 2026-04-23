const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const db = require('./db');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static('../frontend')); 




app.get('/api/menu', (req, res) => {
  db.all('SELECT * FROM menu', (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});


app.post('/api/cart', (req, res) => {
  const { itemId, quantity } = req.body;
  db.get('SELECT * FROM menu WHERE id = ?', [itemId], (err, item) => {
    if (err || !item) {
      return res.status(404).json({ error: 'Item not found' });
    }
    
    const cartId = 'demo-cart'; 
    db.run(
      'INSERT OR REPLACE INTO cart (cartId, itemId, quantity, price) VALUES (?, ?, ?, ?)',
      [cartId, itemId, quantity, item.price * quantity],
      function(err) {
        if (err) {
          return res.status(500).json({ error: err.message });
        }
        getCartTotal(cartId, (total) => {
          res.json({ items: [{...item, quantity, price: item.price * quantity}], total });
        });
      }
    );
  });
});


app.get('/api/cart', (req, res) => {
  const cartId = 'demo-cart';
  getCartTotal(cartId, (total) => {
    res.json({ items: [], total }); 
  });
});


app.post('/api/orders', (req, res) => {
  const { customerName, customerAddress, customerEmail, items, total } = req.body;
  db.run(
    `INSERT INTO orders (customerName, customerEmail, customerAddress, items, total, orderDate) 
     VALUES (?, ?, ?, ?, ?, datetime('now'))`,
    [customerName, customerEmail, customerAddress, JSON.stringify(items), total],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ id: this.lastID, message: 'Order placed successfully!' });
    }
  );
});

function getCartTotal(cartId, callback) {
  db.get(
    `SELECT SUM(price) as total FROM cart WHERE cartId = ?`,
    [cartId],
    (err, row) => {
      callback(row ? row.total || 0 : 0);
    }
  );
}

app.listen(PORT, () => {
  console.log(`Zorco Backend running on http://localhost:${PORT}`);
  console.log(`Menu API: http://localhost:${PORT}/api/menu`);
});

