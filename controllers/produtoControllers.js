const Produtos = require('../models/ProdutoModel')
const multer = require('multer');
const path = require('path');

// Configuração do multer para salvar imagens enviadas pelos formulários
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'public/img'); // pasta onde as imagens serão salvas
    },
    filename: (req, file, cb) => {
        // Gera um nome único baseado em timestamp + extensão original
        cb(null, Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage });

// Exporta middleware multer para uso nas rotas que recebem arquivos
exports.upload = upload.single('imagem');

// Controller: busca e renderiza todos os produtos
exports.getAllProdutos = (req, res) => {
    Produtos.getAllProdutos((Produtos) => {
        res.render('relatorios', { Produtos });
    });
};

exports.getProdutosById = (req, res) => {
    const ProdutosId = req.params.id;
    Produtos.getProdutosById(ProdutosId, (produto) => {
        res.render('edit', { Produto: produto });
    });
};

// Exibir usuário antes de deletar
exports.getDeleteByProdutos = (req, res) => {
    const ProdutosId = req.params.id;
    Produtos.getProdutosById(ProdutosId, (produto) => {
        res.render('delete', { Produto: produto });
    });
};

exports.addProdutos = (req, res) => {
    console.log('Body:', req.body);
    console.log('File:', req.file);

     const newProdutos = {
        nome: req.body.nome, // Corrigido para 'nome'
        descricao: req.body.descricao,
        preco: req.body.preco,
        categoria: req.body.categoria,
        imagem: req.file ? '/img/' + req.file.filename : null
    };
    // Cria registro no banco e redireciona para a listagem
    Produtos.addProdutos(newProdutos, () => {
        res.redirect('/relatorios');
    });
};

exports.updateProdutos = (req, res) => {
    const ProdutosId = req.params.id;
    const updatedProdutos = {
        nome: req.body.nome, // Corrigido para 'nome'
        descricao: req.body.descricao,
        preco: req.body.preco
    };
    Produtos.updateProdutos(ProdutosId, updatedProdutos, () => {
        res.redirect('/relatorios');
    });
};

exports.deleteProdutos = (req, res) => {
    const ProdutosId = req.params.id;
    Produtos.deleteProdutos(ProdutosId, () => {
        res.redirect('/relatorios');
    });
};


//Função usada para logar
exports.loginAdmin = (req, res) => {
    const { Adminname, password } = req.body;
    Admin.getAdminByAdminname(Adminname, (Admin) => {
        if (Admin && Admin.pass === password) {
            res.redirect('/')
        } else {
            res.render('login', { loginFalhou: true});
        }
   })
};
