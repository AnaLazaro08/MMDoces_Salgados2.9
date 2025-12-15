// controllers/adminPedidosController.js
const { Order } = require('../models/OrderModel');

exports.getPedidos = (req, res) => {
  if (!req.session.user || req.session.user.ifadmin !== 1) {
    return res.redirect('/');
  }
  Order.getAllWithDetails((err, orders) => {
    res.render('admin-pedidos', { 
      orders, 
    nivel: req.user ? req.user.nivel : 'admin' });
  });
};

exports.updateStatus = (req, res) => {
  const { status } = req.body;
  Order.updateStatus(req.params.id, status, () => {
    res.redirect('/admin/pedidos');
  });
};

exports.getPedidoDetalhes = (req, res) => {
  const orderId = req.params.id;
  Order.getItemsByOrderId(orderId, (err, items) => {
    res.json(items);
  });
};

