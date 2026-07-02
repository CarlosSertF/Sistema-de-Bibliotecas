const jwt = require('jsonwebtoken');

const authMiddleware = (papeisPermitidos = []) => {
  return (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({ erro: 'Token não fornecido.' });
    }

    const token = authHeader.split(' ')[1]; // Extrai o token de "Bearer <token>"

    try {
      const decodificado = jwt.verify(token, process.env.JWT_SECRET);
      req.usuario = decodificado; // Salva os dados do token na requisição

      // Se a rota exige papéis específicos, verificamos aqui
      if (papeisPermitidos.length > 0 && !papeisPermitidos.includes(req.usuario.papel)) {
        return res.status(403).json({ erro: 'Acesso negado para este perfil.' });
      }

      next(); // Libera a passagem para o controlador
    } catch (err) {
      return res.status(401).json({ erro: 'Token inválido ou expirado.' });
    }
  };
};

module.exports = authMiddleware;