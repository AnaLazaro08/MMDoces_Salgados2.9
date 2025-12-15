const db = require('../config/db');
const bcrypt = require('bcrypt');

// Model para operações relacionadas a usuários
const users = {
    // Cria um novo usuário: criptografa a senha antes de salvar
    criar: (name, email, senha, phone, callback) => {
        bcrypt.hash(senha, 10, (err, hash) => {
            if (err) return callback(err);
            senha = hash;
            const sql = 'INSERT INTO users (name, email, password, phone) VALUES (?, ?, ?, ?)';
            db.query(sql, [name, email, senha, phone], callback);
        });
    },

    // Busca um usuário pelo email (usado no login)
    buscarPorEmail: (email, callback) => {
        const sql = 'SELECT * FROM users WHERE email = ?';
        db.query(sql, [email], (err, results) => {
            if (err) return callback(err);
            if (results.length === 0) return callback(null, undefined); // sem resultado
            callback(null, results[0]);
        });
    }
};

module.exports = users;
