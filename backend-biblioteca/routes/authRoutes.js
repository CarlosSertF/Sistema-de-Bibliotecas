const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middlewares/authMiddleware');


router.post('/login', authController.login);
router.post('/registrar-admin', authController.registrarAdmin); // Rota provisória para setup inicial
router.post('/registrar', authMiddleware(['ADMIN']), authController.registrarUsuario);

module.exports = router;

