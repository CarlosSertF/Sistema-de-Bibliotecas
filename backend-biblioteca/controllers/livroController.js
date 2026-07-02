const { Op } = require('sequelize');
const { Livro } = require('../models');

const livroController = {
  // Criar um novo livro
  async criar(req, res) {
    try {
      const { titulo, autor, editora, ano_publicacao, categoria, isbn, qtd_total } = req.body;

      // Verifica se o ISBN já existe
      const livroExistente = await Livro.findOne({ where: { isbn } });
      if (livroExistente) {
        return res.status(400).json({ erro: 'Já existe um livro cadastrado com este ISBN.' });
      }

      const novoLivro = await Livro.create({
        titulo,
        autor,
        editora,
        ano_publicacao,
        categoria,
        isbn,
        qtd_total,
        qtd_disponivel: qtd_total, // Ao cadastrar, a quantidade disponível é igual à total
        status: qtd_total > 0 ? 'DISPONIVEL' : 'INDISPONIVEL'
      });

      return res.status(201).json(novoLivro);
    } catch (erro) {
      return res.status(500).json({ erro: 'Erro ao cadastrar o livro.', detalhes: erro.message });
    }
  },

  // Listar livros com filtros dinâmicos (Busca)
  async listar(req, res) {
    try {
      const { titulo, autor, categoria, isbn, disponivel } = req.query;
      const filtros = {};

      // Aplicando filtros caso venham na query da URL (?titulo=Harry&categoria=Fantasia)
      if (titulo) filtros.titulo = { [Op.iLike]: `%${titulo}%` }; // iLike não diferencia maiúsculas/minúsculas no Postgres (use 'like' se for MySQL)
      if (autor) filtros.autor = { [Op.iLike]: `%${autor}%` };
      if (categoria) filtros.categoria = { [Op.iLike]: `%${categoria}%` };
      if (isbn) filtros.isbn = isbn;
      
      if (disponivel === 'true') {
        filtros.status = 'DISPONIVEL';
        filtros.qtd_disponivel = { [Op.gt]: 0 }; // Quantidade disponível maior que 0
      }

      const livros = await Livro.findAll({ where: filtros });
      return res.json(livros);
    } catch (erro) {
      return res.status(500).json({ erro: 'Erro ao buscar livros.' });
    }
  },

  // Buscar livro por ID
  async buscarPorId(req, res) {
    try {
      const livro = await Livro.findByPk(req.params.id);
      if (!livro) {
        return res.status(404).json({ erro: 'Livro não encontrado.' });
      }
      return res.json(livro);
    } catch (erro) {
      return res.status(500).json({ erro: 'Erro ao buscar o livro.' });
    }
  },

  // Atualizar dados de um livro
  async atualizar(req, res) {
    try {
      const { id } = req.params;
      const { titulo, autor, editora, ano_publicacao, categoria, isbn, qtd_total, qtd_disponivel } = req.body;

      const livro = await Livro.findByPk(id);
      if (!livro) {
        return res.status(404).json({ erro: 'Livro não encontrado.' });
      }

      // Atualiza o status automaticamente baseando-se na quantidade disponível
      let novoStatus = livro.status;
      if (qtd_disponivel !== undefined) {
        novoStatus = qtd_disponivel > 0 ? 'DISPONIVEL' : 'INDISPONIVEL';
      }

      await livro.update({
        titulo, autor, editora, ano_publicacao, categoria, isbn, qtd_total, qtd_disponivel, status: novoStatus
      });

      return res.json({ mensagem: 'Livro atualizado com sucesso.', livro });
    } catch (erro) {
      return res.status(500).json({ erro: 'Erro ao atualizar o livro.' });
    }
  },

  // Excluir um livro
  async excluir(req, res) {
    try {
      const { id } = req.params;
      const livro = await Livro.findByPk(id);

      if (!livro) {
        return res.status(404).json({ erro: 'Livro não encontrado.' });
      }

      await livro.destroy();
      return res.json({ mensagem: 'Livro excluído com sucesso.' });
    } catch (erro) {
      // Se houver empréstimos atrelados a este livro, a exclusão pode falhar dependendo da restrição de chave estrangeira
      return res.status(500).json({ erro: 'Erro ao excluir o livro. Verifique se há empréstimos vinculados.' });
    }
  }
};

module.exports = livroController;