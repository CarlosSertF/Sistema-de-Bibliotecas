const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Usuario } = require('../models');

const authController = {
  // Rota de Login
  async login(req, res) {
    try {
      const { email, senha } = req.body;

      const usuario = await Usuario.findOne({ where: { email } });
      if (!usuario) {
        return res.status(404).json({ erro: 'Usuário não encontrado.' });
      }

      const senhaValida = await bcrypt.compare(senha, usuario.senha);
      if (!senhaValida) {
        return res.status(401).json({ erro: 'Credenciais inválidas.' });
      }

      // Geração do Payload do Token
      const token = jwt.sign(
        { id: usuario.id, papel: usuario.papel },
        process.env.JWT_SECRET,
        { expiresIn: '8h' }
      );

      return res.json({
        mensagem: 'Login bem-sucedido',
        token,
        usuario: {
          id: usuario.id,
          nome: usuario.nome,
          email: usuario.email,
          papel: usuario.papel
        }
      });
    } catch (erro) {
      return res.status(500).json({ erro: 'Erro interno no servidor.' });
    }
  },

  // NOVA ROTA: Criar funcionários (Admin ou Bibliotecário)
  async registrarUsuario(req, res) {
    try {
      const { nome, email, senha, papel } = req.body;

      // 1. Valida se o papel enviado pelo Frontend é permitido para essa rota
      if (papel !== 'ADMIN' && papel !== 'BIBLIOTECARIO') {
        return res.status(400).json({ erro: 'Papel inválido. Escolha ADMIN ou BIBLIOTECARIO.' });
      }

      // 2. Verifica se o e-mail já existe
      const usuarioExiste = await Usuario.findOne({ where: { email } });
      if (usuarioExiste) {
        return res.status(400).json({ erro: 'E-mail já cadastrado no sistema.' });
      }

      // 3. Criptografa a senha
      const salt = await bcrypt.genSalt(10);
      const senhaHash = await bcrypt.hash(senha, salt);

      // 4. Cria o usuário com o papel dinâmico
      const novoUsuario = await Usuario.create({
        nome,
        email,
        senha: senhaHash,
        papel // Recebe o valor que veio do <select> do Frontend
      });

      return res.status(201).json({ 
        mensagem: 'Usuário criado com sucesso.',
        usuario: { id: novoUsuario.id, nome: novoUsuario.nome, papel: novoUsuario.papel }
      });
    } catch (erro) {
      return res.status(500).json({ erro: 'Erro ao criar usuário.' });
    }
  },

  // Mantive a rota antiga caso você ainda use para testes iniciais
  async registrarAdmin(req, res) {
    try {
      const { nome, email, senha } = req.body;

      const usuarioExiste = await Usuario.findOne({ where: {email}});
      if (usuarioExiste) {
        return res.status(400).json({erro: 'E-mail já cadastrado.'});
      }

      const salt = await bcrypt.genSalt(10);
      const senhaHash = await bcrypt.hash(senha, salt);

      const novoAdmin = await Usuario.create({
        nome,
        email,
        senha: senhaHash,
        papel: 'ADMIN'
      });

      return res.status(201).json({ mensagem: 'Administrador criado com sucesso.' });
    } catch (erro) {
      return res.status(500).json({ erro: 'Erro ao criar administrador.' });
    }
  }
};

module.exports = authController;