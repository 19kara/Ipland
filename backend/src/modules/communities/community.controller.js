const communityService = require('./community.service');

const createCommunity = async (req, res) => {
  try {
    const { name, description, isPrivate } = req.body;
    if (!name) return res.status(400).json({ message: 'Le nom est requis' });
    const community = await communityService.createCommunity(req.user.id, { name, description, isPrivate });
    res.status(201).json({ community });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const getPublicCommunities = async (req, res) => {
  try {
    const communities = await communityService.getPublicCommunities();
    res.status(200).json({ communities });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getCommunityBySlug = async (req, res) => {
  try {
    const community = await communityService.getCommunityBySlug(req.params.slug, req.user?.id);
    res.status(200).json({ community });
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
};

const joinCommunity = async (req, res) => {
  try {
    const result = await communityService.joinCommunity(req.params.id, req.user.id);
    res.status(200).json(result);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const joinByInviteCode = async (req, res) => {
  try {
    const { inviteCode } = req.body;
    if (!inviteCode) return res.status(400).json({ message: 'Code d\'invitation requis' });
    const result = await communityService.joinByInviteCode(inviteCode, req.user.id);
    res.status(200).json(result);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const updateCommunity = async (req, res) => {
  try {
    const community = await communityService.updateCommunity(req.params.id, req.user.id, req.body);
    res.status(200).json({ community });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const deleteCommunity = async (req, res) => {
  try {
    const result = await communityService.deleteCommunity(req.params.id, req.user.id);
    res.status(200).json(result);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const leaveCommunity = async (req, res) => {
  try {
    const result = await communityService.leaveCommunity(req.params.id, req.user.id);
    res.status(200).json(result);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const getMyCommunities = async (req, res) => {
  try {
    const communities = await communityService.getMyCommunities(req.user.id);
    res.status(200).json({ communities });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createCommunity,
  getPublicCommunities,
  getCommunityBySlug,
  joinCommunity,
  joinByInviteCode,
  updateCommunity,
  deleteCommunity,
  leaveCommunity,
  getMyCommunities,
};