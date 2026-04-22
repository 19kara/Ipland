const channelService = require('./channel.service');

const createChannel = async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ message: 'Le nom du salon est requis' });
    const channel = await channelService.createChannel(req.params.communityId, req.user.id, { name, description });
    res.status(201).json({ channel });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const getChannels = async (req, res) => {
  try {
    const channels = await channelService.getChannels(req.params.communityId, req.user.id);
    res.status(200).json({ channels });
  } catch (error) {
    res.status(403).json({ message: error.message });
  }
};

const getMessages = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const messages = await channelService.getMessages(req.params.channelId, req.user.id, page);
    res.status(200).json({ messages });
  } catch (error) {
    res.status(403).json({ message: error.message });
  }
};

const sendMessage = async (req, res) => {
  try {
    const { content } = req.body;
    if (!content) return res.status(400).json({ message: 'Le contenu du message est requis' });
    const message = await channelService.sendMessage(req.params.channelId, req.user.id, content);
    res.status(201).json({ message });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const editMessage = async (req, res) => {
  try {
    const { content } = req.body;
    if (!content) return res.status(400).json({ message: 'Le contenu est requis' });
    const message = await channelService.editMessage(req.params.messageId, req.user.id, content);
    res.status(200).json({ message });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const deleteMessage = async (req, res) => {
  try {
    const result = await channelService.deleteMessage(req.params.messageId, req.user.id);
    res.status(200).json(result);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

module.exports = { createChannel, getChannels, getMessages, sendMessage, editMessage, deleteMessage };