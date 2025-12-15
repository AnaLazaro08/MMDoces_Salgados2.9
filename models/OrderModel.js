// models/OrderModel.js
const db = require('../config/db');

const Order = {
  create: (userId, total, delivery_type, address, callback) => {
    const sql = `
      INSERT INTO orders (user_id, total, delivery_type, address)
      VALUES (?, ?, ?, ?)
    `;
    db.query(sql, [userId, total, delivery_type, address], callback);
  },

  getAllWithDetails: (callback) => {
    const sql = `
      SELECT o.*, u.nome AS cliente_nome, u.phone
      FROM orders o
      LEFT JOIN users u ON o.user_id = u.id
      ORDER BY o.created_at DESC
    `;
    db.query(sql, callback);
  },

  getItemsByOrderId: (orderId, callback) => {
    const sql = `
      SELECT oi.*, oi.product_name, p.nome AS produto_nome
      FROM order_items oi
      LEFT JOIN produtos p ON oi.produto_id = p.id
      WHERE oi.order_id = ?
    `;
    db.query(sql, [orderId], callback);
  },

  updateStatus: (orderId, status, callback) => {
    db.query('UPDATE orders SET status = ? WHERE id = ?', [status, orderId], callback);
  },

  getByUserId: (userId, callback) => {
    db.query('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC', [userId], callback);
  }
};

const OrderItem = {
  createMultiple: (items, callback) => {
    if (!items || items.length === 0) return callback(null);

    // Valida todos os itens antes
    for (const item of items) {
      if (!item.order_id || !item.produto_id || !item.product_name || !item.quantidade || !item.price) {
        console.error('Item inválido detectado antes de inserir no DB:', item);
        return callback(new Error('Item inválido detectado.'));
      }
    }

    // Cria placeholders para cada item
    const placeholders = items.map(() => '(?, ?, ?, ?, ?)').join(', ');
    const values = [];

    items.forEach(item => {
      values.push(item.order_id, item.produto_id, item.product_name, item.quantidade, item.price);
    });

    const sql = `
      INSERT INTO order_items (order_id, produto_id, product_name, quantidade, price)
      VALUES ${placeholders}
    `;

    // Log completo de debug
    console.log('Executando SQL de inserção:', sql);
    console.log('Com valores:', values);

    db.query(sql, values, callback);
  }
};

module.exports = { Order, OrderItem };
