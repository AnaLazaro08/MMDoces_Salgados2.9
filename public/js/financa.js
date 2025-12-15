// Script de finanças: controla entradas/saídas simples e gera PDF
// Usa localStorage (`db_items`) para persistir dados no navegador
const tbody = document.querySelector("tbody");
const descItem = document.querySelector("#desc");
const amount = document.querySelector("#amount");
const type = document.querySelector("#type");
const btnNew = document.querySelector("#btnNew");

const incomes = document.querySelector(".incomes");
const expenses = document.querySelector(".expenses");
const total = document.querySelector(".total");

let items;

// Ao clicar em Novo, valida campos e adiciona item na lista
btnNew.onclick = () => {
  if (descItem.value === "" || amount.value === "" || type.value === "") {
    return alert("Preencha todos os campos!");
  }

  items.push({
    desc: descItem.value,
    amount: Math.abs(amount.value).toFixed(2),
    type: type.value,
  });

  setItensBD();

  loadItens();

  descItem.value = "";
  amount.value = "";
};

// Remove item por índice
function deleteItem(index) {
  items.splice(index, 1);
  setItensBD();
  loadItens();
}

// Insere uma linha (tr) na tabela para cada item
function insertItem(item, index) {
  let tr = document.createElement("tr");

  tr.innerHTML = `
    <td>${item.desc}</td>
    <td>R$ ${item.amount}</td>
    <td class="columnType">${
      item.type === "Entrada"
        ? '<i class="bx bxs-chevron-up-circle"></i>'
        : '<i class="bx bxs-chevron-down-circle"></i>'
    }</td>
    <td class="columnAction">
      <button onclick="deleteItem(${index})"><i class='bx bx-trash'></i></button>
    </td>
  `;

  tbody.appendChild(tr);
}

// Carrega os itens do localStorage e renderiza
function loadItens() {
  items = getItensBD();
  tbody.innerHTML = "";
  items.forEach((item, index) => {
    insertItem(item, index);
  });

  getTotals();
}

// Calcula total de entradas, saídas e saldo
function getTotals() {
  const amountIncomes = items
    .filter((item) => item.type === "Entrada")
    .map((transaction) => Number(transaction.amount));

  const amountExpenses = items
    .filter((item) => item.type === "Saída")
    .map((transaction) => Number(transaction.amount));

  const totalIncomes = amountIncomes
    .reduce((acc, cur) => acc + cur, 0)
    .toFixed(2);

  const totalExpenses = Math.abs(
    amountExpenses.reduce((acc, cur) => acc + cur, 0)
  ).toFixed(2);

  const totalItems = (totalIncomes - totalExpenses).toFixed(2);

  incomes.innerHTML = totalIncomes;
  expenses.innerHTML = totalExpenses;
  total.innerHTML = totalItems;
}

// Helpers para localStorage
const getItensBD = () => JSON.parse(localStorage.getItem("db_items")) ?? [];
const setItensBD = () =>
  localStorage.setItem("db_items", JSON.stringify(items));

// Inicializa a página carregando itens existentes
loadItens();






// filepath: t:\Gomes\SistemaFinança\script.js
document.getElementById('btnPDF').addEventListener('click', function () {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  // Título
  doc.setFontSize(18);
  doc.text('Relatório de Finanças', 14, 18);

  // Resumo
  doc.setFontSize(12);
  doc.text(`Entradas: R$ ${document.querySelector('.incomes').textContent}`, 14, 30);
  doc.text(`Saídas: R$ ${document.querySelector('.expenses').textContent}`, 14, 38);
  doc.text(`Total: R$ ${document.querySelector('.total').textContent}`, 14, 46);

  // Tabela
  let startY = 60;
  doc.setFontSize(14);
  doc.text('Movimentações:', 14, startY);

  startY += 8;
  doc.setFontSize(11);
  doc.text('Descrição', 14, startY);
  doc.text('Valor', 110, startY);
  doc.text('Tipo', 170, startY);

  startY += 6;

  // Use o array items para garantir o tipo correto
  items.forEach((item) => {
    doc.text(item.desc, 14, startY);
    doc.text(`R$ ${item.amount}`, 110, startY);
    doc.text(item.type, 170, startY);
    startY += 6;
  });

  doc.save('financas.pdf');
});