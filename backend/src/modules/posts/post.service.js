const { Post, Like, Comment, User } = require('../../models/index');
const { Op } = require('sequelize');

const authorAttributes = ['id', 'username', 'displayName', 'avatarUrl', 'academicStatus'];

// Créer une publication
const createPost = async (userId, data) => {
  const { title, description, content, tags, links, isPublic } = data;

  const post = await Post.create({
    title,
    description,
    content: content || '',
    tags: tags || [],
    links: links || [],
    isPublic: isPublic !== undefined ? isPublic : true,
    userId,
  });

  const fullPost = await Post.findByPk(post.id, {
    include: [{ model: User, as: 'author', attributes: authorAttributes }],
  });

  return fullPost;
};

// Fil global — toutes les publications publiques
const getPublicFeed = async (page = 1, tag = null) => {
  const limit = 20;
  const offset = (page - 1) * limit;
  const where = { isPublic: true };
  if (tag) where.tags = { [Op.contains]: [tag] };

  const posts = await Post.findAndCountAll({
    where,
    include: [{ model: User, as: 'author', attributes: authorAttributes }],
    order: [['createdAt', 'DESC']],
    limit,
    offset,
  });

  return {
    posts: posts.rows,
    total: posts.count,
    page,
    totalPages: Math.ceil(posts.count / limit),
  };
};

// Mes publications
const getMyPosts = async (userId, page = 1) => {
  const limit = 20;
  const offset = (page - 1) * limit;

  const posts = await Post.findAndCountAll({
    where: { userId },
    include: [{ model: User, as: 'author', attributes: authorAttributes }],
    order: [['createdAt', 'DESC']],
    limit,
    offset,
  });

  return {
    posts: posts.rows,
    total: posts.count,
    page,
    totalPages: Math.ceil(posts.count / limit),
  };
};

// Publications d'un utilisateur (profil public)
const getUserPosts = async (username, page = 1) => {
  const limit = 20;
  const offset = (page - 1) * limit;

  const user = await User.findOne({ where: { username } });
  if (!user) throw new Error('Utilisateur introuvable');

  const posts = await Post.findAndCountAll({
    where: { userId: user.id, isPublic: true },
    include: [{ model: User, as: 'author', attributes: authorAttributes }],
    order: [['createdAt', 'DESC']],
    limit,
    offset,
  });

  return {
    posts: posts.rows,
    total: posts.count,
    page,
    totalPages: Math.ceil(posts.count / limit),
  };
};

// Détail d'une publication
const getPostById = async (postId, userId) => {
  const post = await Post.findByPk(postId, {
    include: [
      { model: User, as: 'author', attributes: authorAttributes },
      {
        model: Comment, as: 'comments',
        where: { parentId: null },
        required: false,
        include: [
          { model: User, as: 'author', attributes: authorAttributes },
          {
            model: Comment, as: 'replies',
            include: [{ model: User, as: 'author', attributes: authorAttributes }],
          },
        ],
      },
    ],
    order: [[{ model: Comment, as: 'comments' }, 'createdAt', 'ASC']],
  });

  if (!post) throw new Error('Publication introuvable');
  if (!post.isPublic && post.userId !== userId) throw new Error('Publication privée');

  // Vérifier si l'utilisateur a liké
  let isLiked = false;
  if (userId) {
    const like = await Like.findOne({ where: { postId, userId } });
    isLiked = !!like;
  }

  return { ...post.toJSON(), isLiked };
};

// Modifier une publication
const updatePost = async (postId, userId, data) => {
  const post = await Post.findByPk(postId);
  if (!post) throw new Error('Publication introuvable');
  if (post.userId !== userId) throw new Error('Vous ne pouvez modifier que vos propres publications');

  const allowedFields = ['title', 'description', 'content', 'tags', 'links', 'isPublic'];
  const updates = {};
  allowedFields.forEach(field => {
    if (data[field] !== undefined) updates[field] = data[field];
  });

  await post.update(updates);
  return post;
};

// Supprimer une publication
const deletePost = async (postId, userId) => {
  const post = await Post.findByPk(postId);
  if (!post) throw new Error('Publication introuvable');
  if (post.userId !== userId) throw new Error('Vous ne pouvez supprimer que vos propres publications');

  await Like.destroy({ where: { postId } });
  await Comment.destroy({ where: { postId } });
  await post.destroy();
  return { message: 'Publication supprimée avec succès' };
};

// Liker / Unliker une publication
const toggleLike = async (postId, userId) => {
  const post = await Post.findByPk(postId);
  if (!post) throw new Error('Publication introuvable');

  const existingLike = await Like.findOne({ where: { postId, userId } });

  if (existingLike) {
    await existingLike.destroy();
    await post.decrement('likesCount');
    return { liked: false, likesCount: post.likesCount - 1 };
  } else {
    await Like.create({ postId, userId });
    await post.increment('likesCount');
    return { liked: true, likesCount: post.likesCount + 1 };
  }
};

// Ajouter un commentaire
const addComment = async (postId, userId, content, parentId = null) => {
  const post = await Post.findByPk(postId);
  if (!post) throw new Error('Publication introuvable');

  if (parentId) {
    const parent = await Comment.findByPk(parentId);
    if (!parent) throw new Error('Commentaire parent introuvable');
    if (parent.parentId) throw new Error('Les réponses imbriquées sont limitées à 1 niveau');
  }

  const comment = await Comment.create({ postId, userId, content, parentId });
  await post.increment('commentsCount');

  const fullComment = await Comment.findByPk(comment.id, {
    include: [{ model: User, as: 'author', attributes: authorAttributes }],
  });

  return fullComment;
};

// Supprimer un commentaire
const deleteComment = async (commentId, userId) => {
  const comment = await Comment.findByPk(commentId);
  if (!comment) throw new Error('Commentaire introuvable');
  if (comment.userId !== userId) throw new Error('Vous ne pouvez supprimer que vos propres commentaires');

  const post = await Post.findByPk(comment.postId);

  await Comment.destroy({ where: { parentId: commentId } });
  await comment.destroy();
  if (post) await post.decrement('commentsCount');

  return { message: 'Commentaire supprimé' };
};

// Recherche par tag
const getPostsByTag = async (tag, page = 1) => {
  const limit = 20;
  const offset = (page - 1) * limit;

  const posts = await Post.findAndCountAll({
    where: {
      isPublic: true,
      tags: { [Op.contains]: [tag] },
    },
    include: [{ model: User, as: 'author', attributes: authorAttributes }],
    order: [['createdAt', 'DESC']],
    limit,
    offset,
  });

  return {
    posts: posts.rows,
    total: posts.count,
    tag,
    page,
    totalPages: Math.ceil(posts.count / limit),
  };
};

module.exports = {
  createPost, getPublicFeed, getMyPosts, getUserPosts,
  getPostById, updatePost, deletePost, toggleLike,
  addComment, deleteComment, getPostsByTag,
};