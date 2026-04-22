const express = require('express');
const router = express.Router();
const userController = require('./user.controller');
const authMiddleware = require('../../middlewares/auth');

// Toutes les routes nécessitent d'être connecté
router.get('/me', authMiddleware, userController.getMyProfile);
router.patch('/me', authMiddleware, userController.updateMyProfile);
router.get('/:username', userController.getUserByUsername);

module.exports = router;