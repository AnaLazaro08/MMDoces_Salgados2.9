// Controllers responsáveis por renderizar páginas e processar ações relacionadas a usuários e relatórios
const Produtos = require('../models/ProdutoModel');
const users = require('../models/UsuarioModel');
const bcrypt = require('bcrypt');

// Helper para formatar telefone em padrão brasileiro
// Formata telefone para exibição no padrão (XX) XXXXX-XXXX ou (XX) XXXX-XXXX
function formatPhone(phone) {
    if (!phone) return '';
    const digits = ('' + phone).replace(/\D/g, '');
    if (digits.length === 11) {
        return '(' + digits.slice(0,2) + ') ' + digits.slice(2,7) + '-' + digits.slice(7);
    } else if (digits.length === 10) {
        return '(' + digits.slice(0,2) + ') ' + digits.slice(2,6) + '-' + digits.slice(6);
    } else if (digits.length > 0) {
        // tenta encaixar de forma intermediária
        if (digits.length <= 2) return '(' + digits;
        if (digits.length <= 6) return '(' + digits.slice(0,2) + ') ' + digits.slice(2);
        if (digits.length <= 10) return '(' + digits.slice(0,2) + ') ' + digits.slice(2,6) + '-' + digits.slice(6);
    }
    return phone;
}

exports.getRelatorios = (req, res) => {
    Produtos.getAllProdutos((produtos) => {
        res.render('relatorios', { 
            produto: produtos,
            nivel: req.session.nivel || ''  // ESSA LINHA É OBRIGATÓRIA
        });
    });
};

// Exibe a tela de login

exports.getLogin = (req, res) => {
    console.log('relatorioControllers.getLogin');
    res.render('login');
    
}

exports.getPerfil = (req, res) => {
    console.log('relatorioControllers.getPerfil');
    // Passa os dados do usuário (armazenados na sessão) para a view de perfil
    const user = req.session.user ? Object.assign({}, req.session.user) : {};
    if (user && user.phone) user.phone = formatPhone(user.phone);
    res.render('perfil',{ nivel: req.session.nivel, user });
}

exports.getContatos = (req, res) => {
    console.log('relatorioControllers.getContatos');
    res.render('Contatos',{ nivel: req.session.nivel });
}

exports.getFinanca = (req, res) => {
    console.log('relatorioControllers.getFinanca');
    res.render('financa',{ nivel: req.session.nivel });
}   

exports.getAdminPedidos = (req, res) => {
    console.log('relatorioControllers.getAdminPedidos');
     res.render('admin-pedidos', { nivel: req.session.nivel,});
}

exports.getAdminPedidos = (req, res) => {
    console.log('relatorioControllers.getAdminPedidos');
    // Passa os dados do usuário (armazenados na sessão) para a view de perfil
    const user = req.session.user ? Object.assign({}, req.session.user) : {};
    if (user && user.phone) user.phone = formatPhone(user.phone);
    res.render('perfil',{ nivel: req.session.nivel, user });
}




exports.getTela = (req, res) => {
    console.log('relatorioControllers.getTela');
    console.log('session',req.session);

    const mensagem = req.session.mensagem;
    req.session.mensagem = undefined;
    if(req.session.nivel)
        res.render('main', { mensagem: mensagem, nivel:req.session.nivel });
    else
        res.render('main', { mensagem: mensagem, nivel:''});
    
};

exports.getCadastro = (req, res) => {
    res.render('cadastro');
};

exports.getBolos = (req, res) => {
    console.log('relatorioControllers.getBolos');
    Produtos.getProdutosPorCategoria('bolos', (produtos) => {
        res.render('bolos', { nivel: req.session.nivel, produtos: produtos || ''});
    });
};

exports.getSalgados = (req, res) => {
    console.log('relatorioControllers.getSalgados');
    Produtos.getProdutosPorCategoria('salgados', (produtos) => {
        res.render('Salgados',  { nivel: req.session.nivel, produtos: produtos || '' });
    });
};

exports.getKitfesta = (req, res) => {
    console.log('relatorioControllers.getKitfesta');
    Produtos.getProdutosPorCategoria('kitfesta', (produtos) => {
        res.render('Kitfesta',  { nivel: req.session.nivel, produtos: produtos || ''});
    });
};

exports.getDiversos = (req, res) => {
    console.log('relatorioControllers.getDiversos');
    Produtos.getProdutosPorCategoria('diversos', (produtos) => {
        res.render('Diversos', { nivel: req.session.nivel, produtos: produtos || ''});
    });
};



exports.postCadastro = (req, res) => {
    const { name, email, password, phone, "confirm-password": confirmPassword } = req.body;
    if (password !== confirmPassword) {
        return res.render('cadastro', { error: 'As senhas não coincidem.' });
    }
    // Normaliza e formata o telefone antes de salvar
    const formattedPhone = formatPhone(phone);
    users.criar(name, email, password, formattedPhone, (err, result) => {
        if (err) {
            console.error("Erro ao cadastrar usuário:", err);
            return res.render('cadastro', { error: 'Erro ao cadastrar usuário.' });
        }

        req.session.mensagem = 'Cadastro feito com sucesso!';
        res.redirect('/');
    });
};

// filepath: c:\Users\aluno\Documents\Ana Gabryelli\MDoces_Salgados\controllers\relatorioControllers.js
exports.postLogin = (req, res) => {
    console.log('relatorioControllers.postLogin');
    const { email, password } = req.body; 
    console.log('email:', email);
    console.log('password:', password);
    users.buscarPorEmail(email, (err, usuario) => {
        console.log('relatorioControllers.postLogin.buscarPorEmail');
        console.log('err:', err);
        console.log('usuario encontrado:', usuario);
        console.log('password: (buscarPorEmail)', password);


        if (err || !usuario) {
            return res.render('login', { error: 'Usuário não encontrado' });
        }


        bcrypt.compare(password, usuario.password, (err, result) => {
            
            console.log('erro =====>',err)
            console.log('resultado =====>',result)

            if (err || !result) {
                return res.render('login', { error: 'Senha incorreta' });
            }


            req.session.nivel = usuario.ifadmin == 1 || usuario.ifadmin === '1' ? 'admin' : 'users';

            console.log('nivel user logado',req.session.nivel);
            const mensagem = req.session.mensagem;
            req.session.mensagem = undefined;
            // Salva os dados do usuário na sessão para uso em outras views (como perfil)
            // garante que o telefone esteja formatado para exibição
            usuario.phone = formatPhone(usuario.phone);
            req.session.user = usuario;

            res.render('main', { mensagem: mensagem, nivel: req.session.nivel });    
        });
    });
};

// Observações:
// - Muitas funções aqui apenas chamam o model e renderizam uma view.
// - O uso de `req.session.nivel` permite controlar o que o usuário pode ver (admin/users).