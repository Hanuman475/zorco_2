const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'data', 'zorco.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  // Create tables
  db.run(`CREATE TABLE IF NOT EXISTS menu (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL,
    category TEXT
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS cart (
    cartId TEXT,
    itemId INTEGER,
    quantity INTEGER,
    price REAL,
    PRIMARY KEY (cartId, itemId)
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customerName TEXT,
    customerEmail TEXT,
    customerAddress TEXT,
    items TEXT,
    total REAL,
    orderDate TEXT
  )`);

 
  db.get('SELECT COUNT(*) as count FROM menu', (err, row) => {
    if (row.count === 0) {
      const menuItems = [
        {name: 'Margherita Pizza', description: 'Classic cheese pizza', price: 12.99, category: 'pizza'},
        {name: 'Pepperoni Pizza', description: 'Spicy pepperoni slices', price: 14.99, category: 'pizza'},
        {name: 'Cheese Burger', description: 'Juicy beef patty with cheese', price: 8.99, category: 'burger'},
        {name: 'Veggie Burger', description: 'Fresh veggie patty', price: 7.99, category: 'burger'},
        {name: 'Chicken Momos', description: 'Steamed chicken dumplings (8 pcs)', price: 6.99, category: 'momos'},
        {name: 'Veg Momos', description: 'Steamed veg dumplings (8 pcs)', price: 5.99, category: 'momos'},
        {name: 'Supreme Pizza', description: 'All toppings pizza', price: 16.99, category: 'pizza'},
        {name: 'BBQ Burger', description: 'BBQ sauce beef burger', price: 9.99, category: 'burger'},
        {name: 'Fried Momos', description: 'Crispy fried chicken momos (6 pcs)', price: 7.99, category: 'momos'}
      ];
      const stmt = db.prepare('INSERT INTO menu (name, description, price, category) VALUES (?, ?, ?, ?)');
      menuItems.forEach(item => stmt.run(item.name, item.description, item.price, item.category));
      stmt.finalize();
      console.log('Sample menu populated!');
    }
  });
});

module.exports = db;

