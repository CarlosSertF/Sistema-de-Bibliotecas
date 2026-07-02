const express = require('express');
const router = express.Router();
const leitorController = require('../controllers/leitorController');
const authMiddleware = require('../middlewares/authMiddleware');

// Rotas funcionais
router.patch('/:id/inativar', authMiddleware(['ADMIN', 'BIBLIOTECARIO']), leitorController.inativar);
router.put('/:id/status', authMiddleware(['ADMIN', 'BIBLIOTECARIO']), leitorController.atualizarStatus);
router.post('/', authMiddleware(['ADMIN', 'BIBLIOTECARIO']), leitorController.criar);
router.get('/', authMiddleware(['ADMIN', 'BIBLIOTECARIO']), leitorController.listar);
router.put('/:id', authMiddleware(['ADMIN', 'BIBLIOTECARIO']), leitorController.atualizar);

module.exports = router;