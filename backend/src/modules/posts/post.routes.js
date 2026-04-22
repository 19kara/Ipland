const express = require('express');
const router = express.Router();
const postController = require('./post.controller');
const authMiddleware = require('../../middlewares/auth');

// Feed
router.get('/', postController.getPublicFeed);
router.get('/me', authMiddleware, postController.getMyPosts);
router.get('/tag/:tag', postController.getPostsByTag);
router.get('/user/:username', postController.getUserPosts);

// CRUD publications
router.post('/', authMiddleware, postController.createPost);
router.get('/:id', postController.getPostById);
router.patch('/:id', authMiddleware, postController.updatePost);
router.delete('/:id', authMiddleware, postController.deletePost);

// Likes & Commentaires
router.post('/:id/like', authMiddleware, postController.toggleLike);
router.post('/:id/comments', authMiddleware, postController.addComment);
router.delete('/:id/comments/:commentId', authMiddleware, postController.deleteComment);

module.exports = router;