//Verifica se o usuário está logado:
const authMiddleware = (req, res, next) => {
  if (req.session && req.session.user) {
    return next();
  }
  res.redirect('/login');
};
module.exports = authMiddleware;