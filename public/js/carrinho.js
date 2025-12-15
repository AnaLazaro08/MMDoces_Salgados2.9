// Script do carrinho de compras
// Usa localStorage para manter os itens salvos no navegador
document.addEventListener('DOMContentLoaded', function () {

  // ===== Elementos do DOM usados pelo carrinho =====
  const cartModal = document.getElementById('cart-modal');
  const openCartBtn = document.getElementById('open-cart-btn');
  const cartItemsContainer = document.getElementById('cart-items');
  const cartCount = document.getElementById('cart-count');
  const cartTotal = document.getElementById('cart-total');
  const finalizePurchaseBtn = document.getElementById('finalize-purchase');
  const cartSuccess = document.getElementById('cart-success');
  const produtos = document.querySelectorAll('.btn-comprar');

  // ===== Recupera itens do carrinho do localStorage (com proteção) =====
  let cartItems;
  try {
    cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];
  } catch (e) {
    cartItems = [];
    localStorage.removeItem('cartItems');
  }

  // ===== Abre o modal do carrinho =====
  openCartBtn?.addEventListener('click', () => {
    bootstrap.Modal.getOrCreateInstance(cartModal).show();
  });

  // ===== Adiciona evento aos botões "Comprar" =====
  produtos.forEach(btn => {
    btn.addEventListener('click', () => {
      const id = Number(btn.dataset.id);
      const name = btn.dataset.name;
      const price = parseFloat(btn.dataset.price);

      if (!id || !name || isNaN(price)) {
        console.error('Produto inválido:', { id, name, price });
        return;
      }

      addToCart(id, name, price);
    });
  });

  // ===== Função para adicionar/incrementar produto =====
  function addToCart(id, name, price) {
    const item = cartItems.find(i => i.id === id);

    if (item) {
      item.quantidade++;
    } else {
      cartItems.push({
        id,
        name,
        price,
        quantidade: 1
      });
    }

    localStorage.setItem('cartItems', JSON.stringify(cartItems));
    updateCart();
  }

  // ===== Atualiza interface do carrinho =====
  function updateCart() {
    cartItemsContainer.innerHTML = '';
    let total = 0;
    let totalItems = 0;

    if (cartItems.length === 0) {
      cartItemsContainer.innerHTML = '<p class="cart-empty">Carrinho vazio</p>';
    } else {
      cartItems.forEach(item => {
        total += item.price * item.quantidade;
        totalItems += item.quantidade;

        const itemElement = document.createElement('div');
        itemElement.className = 'cart-item d-flex align-items-center justify-content-between mb-2 p-2 border-bottom';

        itemElement.innerHTML = `
          <div class="cart-info d-flex align-items-center flex-grow-1 gap-3">
            <span class="cart-name fw-bold flex-grow-1">${item.name}</span>
            <span class="cart-price text-success">R$ ${item.price.toFixed(2)}</span>
            <input type="number" min="1" value="${item.quantidade}"
              data-id="${item.id}"
              class="form-control form-control-sm cart-qty mx-2"
              style="width: 70px;">
          </div>
          <button class="btn btn-danger btn-sm ms-2" data-id="${item.id}">
            Excluir
          </button>
        `;

        cartItemsContainer.appendChild(itemElement);
      });
    }

    cartCount.textContent = totalItems;
    cartTotal.textContent = `Total: R$ ${total.toFixed(2)}`;

    // ===== Alterar quantidade =====
    document.querySelectorAll('.cart-qty').forEach(input => {
      input.addEventListener('change', e => {
        const id = Number(e.target.dataset.id);
        const quantidade = Math.max(1, parseInt(e.target.value) || 1);

        const item = cartItems.find(i => i.id === id);
        if (item) item.quantidade = quantidade;

        localStorage.setItem('cartItems', JSON.stringify(cartItems));
        updateCart();
      });
    });

    // ===== Remover item =====
    document.querySelectorAll('.cart-item .btn-danger').forEach(btn => {
      btn.addEventListener('click', e => {
        const id = Number(e.target.dataset.id);
        cartItems = cartItems.filter(i => i.id !== id);

        localStorage.setItem('cartItems', JSON.stringify(cartItems));
        updateCart();
      });
    });
  }

  // ===== Controle do endereço =====
  const deliveryOptions = document.querySelectorAll('input[name="deliveryOption"]');
  const deliveryAddressBlock = document.getElementById('delivery-address');

  function toggleAddressBlock() {
    const selected = document.querySelector('input[name="deliveryOption"]:checked')?.value;
    deliveryAddressBlock?.classList.toggle('d-none', selected !== 'entrega');
  }

  toggleAddressBlock();
  deliveryOptions.forEach(opt => opt.addEventListener('change', toggleAddressBlock));

  // ===== Finalizar pedido =====
  finalizePurchaseBtn?.addEventListener('click', async () => {

    if (cartItems.length === 0) {
      alert('Seu carrinho está vazio.');
      return;
    }

    if (finalizePurchaseBtn.disabled) return;
    finalizePurchaseBtn.disabled = true;

    try {
      const deliveryType = document.querySelector('input[name="deliveryOption"]:checked')?.value || 'retirada';
      let address = '';

      if (deliveryType === 'entrega') {
        const street = document.getElementById('addr-street')?.value.trim();
        const number = document.getElementById('addr-number')?.value.trim();

        if (!street || !number) {
          alert('Informe Rua e Número para entrega.');
          finalizePurchaseBtn.disabled = false;
          return;
        }

        address = `${street}, ${number}`;
      }

      const total = cartItems.reduce((s, i) => s + i.price * i.quantidade, 0);
      const total_items = cartItems.reduce((s, i) => s + i.quantidade, 0);
      const product_name = cartItems.map(i => i.name).join(', ');

      const response = await fetch('/finalizar-pedido', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cartItems,
          total,
          total_items,
          product_name,
          deliveryType,
          address
        })
      });

      // 🔥 LIMPA O CARRINHO ANTES DE QUALQUER REDIRECT
      cartItems = [];
      localStorage.removeItem('cartItems');
      updateCart();

      if (response.redirected) {
        window.location.href = response.url;
        return;
      }

      const result = await response.json();

      if (result.success) {
        cartSuccess.textContent = 'Compra concluída com sucesso!';
        cartSuccess.classList.remove('d-none');

        setTimeout(() => {
          bootstrap.Modal.getOrCreateInstance(cartModal).hide();
          cartSuccess.classList.add('d-none');
        }, 3000);
      }

    } catch (err) {
      alert('Erro ao finalizar pedido.');
      console.error(err);
    } finally {
      finalizePurchaseBtn.disabled = false;
    }
  });

  // ===== Renderiza o carrinho ao carregar a página =====
  updateCart();

});
