const express = require('express');
const router = express.Router();
const livroController = require('../controllers/livroController');
const authMiddleware = require('../middlewares/authMiddleware');



// Qualquer usuário logado (ADMIN, BIBLIOTECARIO, LEITOR) pode visualizar e buscar livros
router.get('/', authMiddleware(['ADMIN', 'BIBLIOTECARIO', 'LEITOR']), livroController.listar);
router.get('/:id', authMiddleware(['ADMIN', 'BIBLIOTECARIO', 'LEITOR']), livroController.buscarPorId);

// Apenas ADMIN e BIBLIOTECARIO podem criar e editar livros
router.post('/', authMiddleware(['ADMIN', 'BIBLIOTECARIO']), livroController.criar);
router.put('/:id', authMiddleware(['ADMIN', 'BIBLIOTECARIO']), livroController.atualizar);

// Apenas ADMIN pode excluir livros (conforme escopo do projeto)
router.delete('/:id', authMiddleware(['ADMIN']), livroController.excluir);

module.exports = router;

