const sequelize = require('../config/database');
const User = require('./User');
const Community = require('./Community');
const CommunityMember = require('./CommunityMember');
const Channel = require('./Channel');
const Message = require('./Message');
const Post = require('./Post');
const Like = require('./Like');
const Comment = require('./Comment');

// User <-> Community
User.hasMany(Community, { foreignKey: 'ownerId', as: 'ownedCommunities' });
Community.belongsTo(User, { foreignKey: 'ownerId', as: 'owner' });

// Community <-> CommunityMember
Community.hasMany(CommunityMember, { foreignKey: 'communityId', as: 'memberships' });
CommunityMember.belongsTo(Community, { foreignKey: 'communityId', as: 'community' });

// User <-> CommunityMember
User.hasMany(CommunityMember, { foreignKey: 'userId', as: 'memberships' });
CommunityMember.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Community <-> Channel
Community.hasMany(Channel, { foreignKey: 'communityId', as: 'channels' });
Channel.belongsTo(Community, { foreignKey: 'communityId', as: 'community' });

// Channel <-> Message
Channel.hasMany(Message, { foreignKey: 'channelId', as: 'messages' });
Message.belongsTo(Channel, { foreignKey: 'channelId', as: 'channel' });

// User <-> Message
User.hasMany(Message, { foreignKey: 'userId', as: 'messages' });
Message.belongsTo(User, { foreignKey: 'userId', as: 'author' });

// User <-> Post
User.hasMany(Post, { foreignKey: 'userId', as: 'posts' });
Post.belongsTo(User, { foreignKey: 'userId', as: 'author' });

// Post <-> Like
Post.hasMany(Like, { foreignKey: 'postId', as: 'likes' });
Like.belongsTo(Post, { foreignKey: 'postId', as: 'post' });
User.hasMany(Like, { foreignKey: 'userId', as: 'likes' });
Like.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Post <-> Comment
Post.hasMany(Comment, { foreignKey: 'postId', as: 'comments' });
Comment.belongsTo(Post, { foreignKey: 'postId', as: 'post' });
User.hasMany(Comment, { foreignKey: 'userId', as: 'comments' });
Comment.belongsTo(User, { foreignKey: 'userId', as: 'author' });
Comment.hasMany(Comment, { foreignKey: 'parentId', as: 'replies' });
Comment.belongsTo(Comment, { foreignKey: 'parentId', as: 'parent' });

const syncDatabase = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Connexion PostgreSQL établie');
    await sequelize.sync({ alter: true });
    console.log('✅ Tables synchronisées');
  } catch (error) {
    console.error('❌ Erreur de connexion :', error);
    process.exit(1);
  }
};

module.exports = {
  sequelize, User, Community, CommunityMember,
  Channel, Message, Post, Like, Comment, syncDatabase
};