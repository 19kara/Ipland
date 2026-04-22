const postService = require('./post.service');

const createPost = async (req, res) => {
  try {
    const { title, description, content, tags, links, isPublic } = req.body;
    if (!title || !description) return res.status(400).json({ message: 'Titre et description requis' });
    const post = await postService.createPost(req.user.id, { title, description, content, tags, links, isPublic });
    res.status(201).json({ post });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const getPublicFeed = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const tag = req.query.tag || null;
    const result = await postService.getPublicFeed(page, tag);
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMyPosts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const result = await postService.getMyPosts(req.user.id, page);
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getUserPosts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const result = await postService.getUserPosts(req.params.username, page);
    res.status(200).json(result);
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
};

const getPostById = async (req, res) => {
  try {
    const post = await postService.getPostById(req.params.id, req.user?.id);
    res.status(200).json({ post });
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
};

const updatePost = async (req, res) => {
  try {
    const post = await postService.updatePost(req.params.id, req.user.id, req.body);
    res.status(200).json({ post });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const deletePost = async (req, res) => {
  try {
    const result = await postService.deletePost(req.params.id, req.user.id);
    res.status(200).json(result);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const toggleLike = async (req, res) => {
  try {
    const result = await postService.toggleLike(req.params.id, req.user.id);
    res.status(200).json(result);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const addComment = async (req, res) => {
  try {
    const { content, parentId } = req.body;
    if (!content) return res.status(400).json({ message: 'Le contenu est requis' });
    const comment = await postService.addComment(req.params.id, req.user.id, content, parentId);
    res.status(201).json({ comment });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const deleteComment = async (req, res) => {
  try {
    const result = await postService.deleteComment(req.params.commentId, req.user.id);
    res.status(200).json(result);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const getPostsByTag = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const result = await postService.getPostsByTag(req.params.tag, page);
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createPost, getPublicFeed, getMyPosts, getUserPosts,
  getPostById, updatePost, deletePost, toggleLike,
  addComment, deleteComment, getPostsByTag,
};