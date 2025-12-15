const db = require('../config/db');

// Model simples para operações de CRUD na tabela de produtos
const produtos = {
    // Retorna todos os produtos
    getAllProdutos: (callback) => {
        const sql = 'SELECT * FROM produtos';
        db.query(sql, (err, results) => {
            if (err) throw err; // em prod prefira tratar o erro em vez de throw
            callback(results);
        });
    },

    // Retorna um produto pelo id
    getProdutosById: (id, callback) => {
        const sql = 'SELECT * FROM Produtos WHERE id = ?';
        db.query(sql, [id], (err, result) => {
            if (err) throw err;
            callback(result[0]);
        });
    },

    // Insere um novo produto (espera objeto com nome, descricao, preco, imagem, categoria)
    addProdutos: (data, callback) => {
        const sql = 'INSERT INTO Produtos(nome,descricao,preco,imagem,categoria) VALUES(?,?,?,?,?)';
        db.query(sql, [data.nome,data.descricao,data.preco,data.imagem,data.categoria], (err, result) => {
            if (err) throw err;
            callback(result);
        });
    },

    // Atualiza campos de um produto pelo id
    updateProdutos: (id, data, callback) => {
        const sql = 'UPDATE Produtos SET ? WHERE id = ?';
        db.query(sql, [data, id], (err, result) => {
            if (err) throw err;
            callback(result);
        });
    },

    // Remove um produto
    deleteProdutos: (id, callback) => {
        const sql = 'DElete FROM Produtos WHERE id = ?';
        db.query(sql, [id], (err, result) => {
            if (err) throw err;
            callback(result);
        });
    },

    // Busca produto/registro por um campo Adminname (parece não ser usado atualmente)
    getAdiminByAdminname: (Adminname, callback) => {
        const sql = 'SELECT *FROM Produtos WHERE Adminname = ?';
        db.query(sql, [Adminname], (err, result) => {
            if (err) throw err;
            callback(result[0]);
        });
    },

    // Busca produtos por categoria (ex: bolos, salgados)
    getProdutosPorCategoria: (categoria, callback) => {
        const sql = 'SELECT * FROM Produtos WHERE categoria = ?';
        db.query(sql, [categoria], (err, result) => {
            if (err) throw err;
            callback(result);
        });
    }
    
};

module.exports = produtos;