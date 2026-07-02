const { Op } = require('sequelize');
const { Emprestimo, Livro, Leitor, sequelize } = require('../models');

const emprestimoController = {
  // Registrar um novo empréstimo
  async emprestar(req, res) {
    const t = await sequelize.transaction();

    try {
      const { leitor_id, livro_id, data_prevista_devolucao } = req.body;

      // 1. Verifica se o Leitor existe e está ATIVO
      const leitor = await Leitor.findByPk(leitor_id, { transaction: t });
      if (!leitor) {
        await t.rollback();
        return res.status(404).json({ erro: 'Leitor não encontrado.' });
      }
      if (leitor.status === 'INATIVO') {
        await t.rollback();
        return res.status(403).json({ erro: 'Leitores inativos não podem realizar empréstimos.' });
      }

      // 2. Verifica se o Livro existe e tem quantidade disponível
      const livro = await Livro.findByPk(livro_id, { transaction: t });
      if (!livro) {
        await t.rollback();
        return res.status(404).json({ erro: 'Livro não encontrado.' });
      }
      if (livro.qtd_disponivel <= 0) {
        await t.rollback();
        return res.status(400).json({ erro: 'Livro indisponível para empréstimo no momento.' });
      }

      // 3. Cria o registro de Empréstimo
      const novoEmprestimo = await Emprestimo.create({
        leitor_id,
        livro_id,
        data_emprestimo: new Date(),
        data_prevista_devolucao,
        status: 'EM_ABERTO'
      }, { transaction: t });

      // 4. Atualiza o estoque do Livro (diminui 1)
      const novaQtd = livro.qtd_disponivel - 1;
      const novoStatusLivro = novaQtd > 0 ? 'DISPONIVEL' : 'INDISPONIVEL';

      await livro.update({
        qtd_disponivel: novaQtd,
        status: novoStatusLivro
      }, { transaction: t });

      await t.commit();
      return res.status(201).json({ mensagem: 'Empréstimo realizado com sucesso.', emprestimo: novoEmprestimo });

    } catch (erro) {
      await t.rollback();
      return res.status(500).json({ erro: 'Erro ao registrar empréstimo.' });
    }
  },

  // Registrar a devolução de um livro
  async devolver(req, res) {
    const t = await sequelize.transaction();

    try {
      const { id } = req.params; // ID do empréstimo

      const emprestimo = await Emprestimo.findByPk(id, { transaction: t });
      if (!emprestimo) {
        await t.rollback();
        return res.status(404).json({ erro: 'Empréstimo não encontrado.' });
      }
      if (emprestimo.status === 'DEVOLVIDO') {
        await t.rollback();
        return res.status(400).json({ erro: 'Este empréstimo já foi devolvido.' });
      }

      // 1. Atualiza o status e a data do empréstimo
      await emprestimo.update({
        data_real_devolucao: new Date(),
        status: 'DEVOLVIDO'
      }, { transaction: t });

      // 2. Devolve o livro ao estoque (aumenta 1)
      const livro = await Livro.findByPk(emprestimo.livro_id, { transaction: t });
      await livro.update({
        qtd_disponivel: livro.qtd_disponivel + 1,
        status: 'DISPONIVEL' // Sempre fica disponível se acabamos de devolver 1 unidade
      }, { transaction: t });

      await t.commit();
      return res.json({ mensagem: 'Devolução registrada com sucesso.' });

    } catch (erro) {
      await t.rollback();
      return res.status(500).json({ erro: 'Erro ao registrar devolução.' });
    }
  },

  // Listar empréstimos (Com atualização automática de atrasos)
  async listar(req, res) {
    try {
      // --- REGRA DE NEGÓCIO: VERIFICAÇÃO DE ATRASOS ---
      // Antes de fazer a busca, o sistema varre o banco procurando empréstimos
      // que estão 'EM_ABERTO' e cuja data prevista já passou (Op.lt = less than/menor que hoje).
      await Emprestimo.update(
        { status: 'ATRASADO' },
        {
          where: {
            status: 'EM_ABERTO',
            data_prevista_devolucao: {
              [Op.lt]: new Date() // Se a data prevista for menor que o exato momento atual
            }
          }
        }
      );
      // ------------------------------------------------

      const usuarioLogado = req.usuario; // Vem do Token JWT
      const { status, leitor_id, data_inicio, data_fim } = req.query;

      const filtros = {};

      // Filtros por Query Params
      if (status) filtros.status = status;
      if (data_inicio && data_fim) {
        filtros.data_emprestimo = { [Op.between]: [new Date(data_inicio), new Date(data_fim)] };
      }

      // Regra de Acesso: Se for LEITOR, trava a busca apenas para o ID dele
      if (usuarioLogado.papel === 'LEITOR') {
        const perfilLeitor = await Leitor.findOne({ where: { usuario_id: usuarioLogado.id } });
        if (!perfilLeitor) return res.status(404).json({ erro: 'Perfil de leitor não encontrado.' });
        
        filtros.leitor_id = perfilLeitor.id;
      } else if (leitor_id) {
        filtros.leitor_id = leitor_id;
      }

      const emprestimos = await Emprestimo.findAll({
        where: filtros,
        include: [
          { model: Livro, as: 'livro', attributes: ['titulo', 'autor', 'isbn'] },
          { model: Leitor, as: 'leitor', attributes: ['cpf_ra'], include: ['usuario'] }
        ]
      });

      return res.json(emprestimos);
    } catch (erro) {
      return res.status(500).json({ erro: 'Erro ao buscar empréstimos.' });
    }
  }
};

module.exports = emprestimoController;