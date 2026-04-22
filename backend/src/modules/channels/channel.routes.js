const express = require('express');
const router = express.Router({ mergeParams: true });
const channelController = require('./channel.controller');
const authMiddleware = require('../../middlewares/auth');

// Routes salons
router.get('/', authMiddleware, channelController.getChannels);
router.post('/', authMiddleware, channelController.createChannel);

// Routes messages
router.get('/:channelId/messages', authMiddleware, channelController.getMessages);
router.post('/:channelId/messages', authMiddleware, channelController.sendMessage);
router.patch('/messages/:messageId', authMiddleware, channelController.editMessage);
router.delete('/messages/:messageId', authMiddleware, channelController.deleteMessage);

module.exports = router;