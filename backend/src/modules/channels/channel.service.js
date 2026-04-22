const { Channel, Message, User, CommunityMember } = require('../../models/index');

// Vérifier que l'utilisateur est membre de la communauté
const checkMembership = async (communityId, userId) => {
  const member = await CommunityMember.findOne({ where: { communityId, userId } });
  if (!member) throw new Error('Vous n\'êtes pas membre de cette communauté');
  return member;
};

// Créer un salon
const createChannel = async (communityId, userId, data) => {
  await checkMembership(communityId, userId);
  const member = await CommunityMember.findOne({ where: { communityId, userId } });
  if (member.role === 'member') throw new Error('Seuls les admins et modérateurs peuvent créer des salons');

  const channel = await Channel.create({
    name: data.name,
    description: data.description,
    communityId,
  });
  return channel;
};

// Récupérer les salons d'une communauté
const getChannels = async (communityId, userId) => {
  await checkMembership(communityId, userId);
  const channels = await Channel.findAll({
    where: { communityId },
    order: [['createdAt', 'ASC']],
  });
  return channels;
};

// Récupérer les messages d'un salon (avec pagination)
const getMessages = async (channelId, userId, page = 1) => {
  const channel = await Channel.findByPk(channelId);
  if (!channel) throw new Error('Salon introuvable');
  await checkMembership(channel.communityId, userId);

  const limit = 50;
  const offset = (page - 1) * limit;

  const messages = await Message.findAll({
    where: { channelId },
    include: [{ model: User, as: 'author', attributes: ['id', 'username', 'displayName', 'avatarUrl'] }],
    order: [['createdAt', 'DESC']],
    limit,
    offset,
  });

  return messages.reverse();
};

// Envoyer un message
const sendMessage = async (channelId, userId, content) => {
  const channel = await Channel.findByPk(channelId);
  if (!channel) throw new Error('Salon introuvable');
  await checkMembership(channel.communityId, userId);

  const message = await Message.create({ channelId, userId, content });

  const fullMessage = await Message.findByPk(message.id, {
    include: [{ model: User, as: 'author', attributes: ['id', 'username', 'displayName', 'avatarUrl'] }],
  });

  return fullMessage;
};

// Modifier un message
const editMessage = async (messageId, userId, content) => {
  const message = await Message.findByPk(messageId);
  if (!message) throw new Error('Message introuvable');
  if (message.userId !== userId) throw new Error('Vous ne pouvez modifier que vos propres messages');

  await message.update({ content, isEdited: true });
  return message;
};

// Supprimer un message
const deleteMessage = async (messageId, userId) => {
  const message = await Message.findByPk(messageId);
  if (!message) throw new Error('Message introuvable');
  if (message.userId !== userId) throw new Error('Vous ne pouvez supprimer que vos propres messages');

  await message.destroy();
  return { message: 'Message supprimé' };
};

module.exports = { createChannel, getChannels, getMessages, sendMessage, editMessage, deleteMessage };