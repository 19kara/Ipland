const express = require('express');
const router = express.Router();
const communityController = require('./community.controller');
const authMiddleware = require('../../middlewares/auth');

router.get('/', communityController.getPublicCommunities);
router.get('/me', authMiddleware, communityController.getMyCommunities);
router.get('/:slug', communityController.getCommunityBySlug);
router.post('/', authMiddleware, communityController.createCommunity);
router.patch('/:id', authMiddleware, communityController.updateCommunity);
router.delete('/:id', authMiddleware, communityController.deleteCommunity);
router.post('/:id/join', authMiddleware, communityController.joinCommunity);
router.post('/join/invite', authMiddleware, communityController.joinByInviteCode);
router.post('/:id/leave', authMiddleware, communityController.leaveCommunity);

module.exports = router;