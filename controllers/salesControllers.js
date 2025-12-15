// controllers/salesControllers.js
const { Order, OrderItem } = require('../models/OrderModel');

exports.addToCart = (req, res) => {
  if (!req.session.cart) req.session.cart = [];

  const { id, nome, preco } = req.body;

  if (!id || !preco || !nome) {
    console.error('Produto inválido:', req.body);
    return res.status(400).json({ success: false, message: 'Produto inválido' });
  }

  const item = req.session.cart.find(i => i.id == id);

  if (item) {
    item.quantidade = Number(item.quantidade) + 1;
  } else {
    req.session.cart.push({
      id: Number(id),
      nome,
      preco: parseFloat(Number(preco).toFixed(2)),
      quantidade: 1
    });
  }

  console.log('Carrinho atualizado:', req.session.cart);

  res.json({ success: true, cart: req.session.cart });
};

exports.getCart = (req, res) => {
  const cart = req.session.cart || [];
  const total = cart.reduce((s, i) => s + i.preco * i.quantidade, 0).toFixed(2);

  console.log('Carrinho atual:', cart);
  console.log('Total do carrinho:', total);

  res.render('carrinho', { cart, total });
};

exports.checkout = (req, res) => {
  const { delivery_type, address } = req.body;
  const cart = req.session.cart || [];

  if (!req.session.user) return res.redirect('/login');
  if (cart.length === 0) return res.redirect('/');

  const total = cart.reduce((s, i) => s + i.preco * i.quantidade, 0).toFixed(2);

  // cria o pedido
  Order.create(req.session.user.id, total, delivery_type, address, (err, result) => {
    if (err) {
      console.error('Erro ao criar pedido:', err);
      return res.status(500).send('Erro ao criar pedido');
    }

    try {
      const orderId = result.insertId;

      // mapeia os itens do carrinho para o banco
      const items = cart.map(item => {
  console.log('Item no carrinho:', item);  // Aqui
  return {
    order_id: orderId,
    produto_id: item.id,
    product_name: String(item.nome), // Forçar a conversão para string
    quantidade: item.quantidade,
    price: item.preco
  };
});


      // log de debug: mostra exatamente os itens que vão para o banco
      console.log('Itens que serão inseridos no banco:', items);

      // insere os itens em lote
      OrderItem.createMultiple(items, (err) => {
        if (err) {
          console.error('Erro ao salvar itens do pedido:', err);
          return res.status(500).send('Erro ao salvar itens do pedido');
        }

        console.log('Itens inseridos com sucesso!');

        req.session.cart = []; // limpa carrinho

        res.render('pedido-confirmado', {
          orderId,
          total,
          pixKey: 'm.marlimonte@gmail.com'
        });
      });

    } catch (error) {
      console.error('Erro ao processar itens do carrinho:', error);
      return res.status(500).send('Erro ao processar itens do carrinho');
    }
  });
};
