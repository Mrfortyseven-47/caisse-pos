const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database.sqlite');

const db = new sqlite3.Database(dbPath);

// ================= INIT =================

// Table products
function initDB() {
  db.serialize(() => {
    db.run(`
      CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        price INTEGER NOT NULL,
        barcode TEXT UNIQUE,
        description TEXT,
        quantite INTEGER,
        category_id INTEGER,
        FOREIGN KEY(category_id) REFERENCES categories(id)
      )
    `);
  });
}


// ================= CRUD =================

function getCategories() {
  return new Promise((resolve, reject) => {
    db.all(
      "SELECT * FROM categories ORDER BY id DESC",
      [],
      (err, rows) => err ? reject(err) : resolve(rows)
    );
  });
}

function createCategory(name) {
  return new Promise((resolve, reject) => {
    db.run(
      "INSERT INTO categories(name) VALUES(?)",
      [name],
      function(err) {
        if (err) reject(err);
        else resolve(this.lastID);
      }
    );
  });
}

function updateCategory(id, name) {
  return new Promise((resolve, reject) => {
    db.run(
      "UPDATE categories SET name = ? WHERE id = ?",
      [name, id],
      err => err ? reject(err) : resolve()
    );
  });
}

function deleteCategory(id) {
  return new Promise((resolve, reject) => {
    db.run(
      "DELETE FROM categories WHERE id = ?",
      [id],
      err => err ? reject(err) : resolve()
    );
  });
}


// PRODUITS CRUD
function getProducts() {
  return new Promise((resolve, reject) => {
    db.all("SELECT * FROM products ORDER BY id DESC", [], (err, rows) =>
      err ? reject(err) : resolve(rows)
    );
  });
}

function createProduct(data) {
  const { name, price, barcode, description, quantite, category_id } = data;
  return new Promise((resolve, reject) => {
    db.run(
      `INSERT INTO products(name, price, barcode, description, quantite, category_id)
       VALUES(?,?,?,?,?,?)`,
      [name, price, barcode, description, quantite, category_id],
      function (err) {
        if (err) reject(err);
        else resolve(this.lastID);
      }
    );
  });
}

function updateProduct(id, data) {
  const { name, price, barcode, description, quantite, category_id } = data;
  return new Promise((resolve, reject) => {
    db.run(
      `UPDATE products SET name=?, price=?, barcode=?, description=?, quantite=?, category_id=? WHERE id=?`,
      [name, price, barcode, description, quantite, category_id, id],
      err => (err ? reject(err) : resolve())
    );
  });
}

function deleteProduct(id) {
  return new Promise((resolve, reject) => {
    db.run("DELETE FROM products WHERE id=?", [id], err => (err ? reject(err) : resolve()));
  });
}

module.exports = {
  initDB,
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct
};