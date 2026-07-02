const { Op } = require('sequelize');
const bcrypt = require('bcryptjs');
const { Leitor, Usuario, sequelize } = require('../models');

const leitorController = {
  // Criar um novo leitor (cria o Usuário de login e o Perfil de Leitor juntos)
  async criar(req, res) {
    // Inicia uma transação (se uma das criações falhar, o banco desfaz tudo)
    const t = await sequelize.transaction();

    try {
      const { nome, email, senha, cpf_ra, telefone, endereco } = req.body;

      // Verifica se o e-mail ou CPF/RA já existem
      const usuarioExiste = await Usuario.findOne({ where: { email }, transaction: t });
      const leitorExiste = await Leitor.findOne({ where: { cpf_ra }, transaction: t });

      if (usuarioExiste || leitorExiste) {
        await t.rollback();
        return res.status(400).json({ erro: 'E-mail ou CPF/RA já cadastrados no sistema.' });
      }

      // 1. Cria a credencial de login (criptografando a senha)
      const salt = await bcrypt.genSalt(10);
      const senhaHash = await bcrypt.hash(senha, salt);

      const novoUsuario = await Usuario.create({
        nome,
        email,
        senha: senhaHash,
        papel: 'LEITOR' // Força o papel correto
      }, { transaction: t });

      // 2. Cria o perfil do leitor vinculado ao usuário
      const novoLeitor = await Leitor.create({
        cpf_ra,
        telefone,
        endereco,
        usuario_id: novoUsuario.id, // Chave estrangeira
        status: 'ATIVO'
      }, { transaction: t });

      // Se tudo deu certo, confirma a transação no banco
      await t.commit();

      return res.status(201).json({
        mensagem: 'Leitor cadastrado com sucesso.',
        leitor: novoLeitor
      });
    } catch (erro) {
      await t.rollback();
      return res.status(500).json({ erro: 'Erro ao cadastrar leitor.', detalhes: erro.message });
    }
  },

  // Listar leitores com filtros (Nome, CPF/RA)
  async listar(req, res) {
    try {
      const { nome, cpf_ra } = req.query;
      
      const filtrosLeitor = {};
      const filtrosUsuario = {};

      if (cpf_ra) filtrosLeitor.cpf_ra = cpf_ra;
      if (nome) filtrosUsuario.nome = { [Op.iLike]: `%${nome}%` };

      const leitores = await Leitor.findAll({
        where: filtrosLeitor,
        include: [{
          model: Usuario,
          as: 'usuario',
          where: filtrosUsuario,
          attributes: ['id', 'nome', 'email', 'papel'] // Oculta a senha no retorno
        }]
      });

      return res.json(leitores);
    } catch (erro) {
      return res.status(500).json({ erro: 'Erro ao buscar leitores.' });
    }
  },

  // Atualizar dados do leitor
  async atualizar(req, res) {
    try {
      const { id } = req.params;
      const { telefone, endereco, status } = req.body; // Geralmente não se altera CPF, apenas contatos e status

      const leitor = await Leitor.findByPk(id);
      if (!leitor) {
        return res.status(404).json({ erro: 'Leitor não encontrado.' });
      }

      await leitor.update({ telefone, endereco, status });

      return res.json({ mensagem: 'Dados do leitor atualizados.', leitor });
    } catch (erro) {
      return res.status(500).json({ erro: 'Erro ao atualizar leitor.' });
    }
  },

  async atualizarStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body; // Recebe o novo status (ATIVO ou INATIVO)
      
      const leitor = await Leitor.findByPk(id);
      if (!leitor) return res.status(404).json({ erro: 'Leitor não encontrado.' });
    
      await leitor.update({ status });
      return res.json({ mensagem: 'Status atualizado.' });
    } catch (erro) {
      return res.status(500).json({ erro: 'Erro ao atualizar status.' });
    }
  },

  // Inativar Leitor (Exclusão Lógica, mais seguro que deletar do banco)
  async inativar(req, res) {
    try {
      const { id } = req.params;
      const leitor = await Leitor.findByPk(id);

      if (!leitor) {
        return res.status(404).json({ erro: 'Leitor não encontrado.' });
      }

      await leitor.update({ status: 'INATIVO' });
      return res.json({ mensagem: 'Leitor inativado com sucesso. Ele não poderá realizar novos empréstimos.' });
    } catch (erro) {
      return res.status(500).json({ erro: 'Erro ao inativar leitor.' });
    }
  }
};

module.exports = leitorController;