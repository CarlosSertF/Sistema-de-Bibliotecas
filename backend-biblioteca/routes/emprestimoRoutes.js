const express = require('express');
const router = express.Router();
const emprestimoController = require('../controllers/emprestimoController');
const authMiddleware = require('../middlewares/authMiddleware');



router.get('/', authMiddleware(['ADMIN', 'BIBLIOTECARIO', 'LEITOR']), emprestimoController.listar);
router.post('/', authMiddleware(['ADMIN', 'BIBLIOTECARIO']), emprestimoController.emprestar);
router.patch('/:id/devolver', authMiddleware(['ADMIN', 'BIBLIOTECARIO']), emprestimoController.devolver);

module.exports = router;