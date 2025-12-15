const mysql = require('mysql2');

// Configuração da conexão com o banco MySQL
const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'mmdoces_mvc'
});

// Tenta conectar e loga sucesso ou erro (útil em desenvolvimento)
connection.connect((err) => {
    if (err) {
        console.error('Erro ao conectar ao banco de dados:', err);
    } else {
        console.log('Conectado ao banco de dados MySQL!');
    }
});

// Exporta a conexão para ser usada pelos models
module.exports = connection;