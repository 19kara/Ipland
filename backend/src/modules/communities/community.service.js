const { v4: uuidv4 } = require('uuid');
const { Community, CommunityMember, User } = require('../../models/index');

// Générer un slug unique à partir du nom
const generateSlug = (name) => {
  return name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    + '-' + Math.random().toString(36).substring(2, 7);
};

// Générer un code d'invitation unique
const generateInviteCode = () => {
  return Math.random().toString(36).substring(2, 10).toUpperCase();
};

// Créer une communauté
const createCommunity = async (userId, data) => {
  const { name, description, isPrivate } = data;

  const slug = generateSlug(name);
  const inviteCode = generateInviteCode();

  const community = await Community.create({
    name,
    description,
    isPrivate: isPrivate || false,
    slug,
    inviteCode,
    ownerId: userId,
  });

  // Le créateur devient automatiquement admin
  await CommunityMember.create({
    communityId: community.id,
    userId,
    role: 'admin',
  });

  return community;
};

// Récupérer toutes les communautés publiques
const getPublicCommunities = async () => {
  const communities = await Community.findAll({
    where: { isPrivate: false },
    include: [
      { model: User, as: 'owner', attributes: ['id', 'username', 'displayName', 'avatarUrl'] },
      { model: CommunityMember, as: 'memberships', attributes: ['id'] },
    ],
    order: [['createdAt', 'DESC']],
  });

  return communities.map(c => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    avatarUrl: c.avatarUrl,
    isPrivate: c.isPrivate,
    owner: c.owner,
    memberCount: c.memberships.length,
    createdAt: c.createdAt,
  }));
};

// Récupérer une communauté par son slug
const getCommunityBySlug = async (slug, userId) => {
  const community = await Community.findOne({
    where: { slug },
    include: [
      { model: User, as: 'owner', attributes: ['id', 'username', 'displayName', 'avatarUrl'] },
      { model: CommunityMember, as: 'memberships', include: [
        { model: User, as: 'user', attributes: ['id', 'username', 'displayName', 'avatarUrl'] }
      ]},
    ],
  });

  if (!community) throw new Error('Communauté introuvable');

  // Si privée, vérifier que l'utilisateur est membre
  if (community.isPrivate) {
    const isMember = community.memberships.some(m => m.userId === userId);
    if (!isMember) throw new Error('Accès refusé à cette communauté privée');
  }

  return {
    id: community.id,
    name: community.name,
    slug: community.slug,
    description: community.description,
    avatarUrl: community.avatarUrl,
    isPrivate: community.isPrivate,
    inviteCode: community.ownerId === userId ? community.inviteCode : undefined,
    owner: community.owner,
    members: community.memberships.map(m => ({
      id: m.user.id,
      username: m.user.username,
      displayName: m.user.displayName,
      avatarUrl: m.user.avatarUrl,
      role: m.role,
    })),
    memberCount: community.memberships.length,
  };
};

// Rejoindre une communauté publique
const joinCommunity = async (communityId, userId) => {
  const community = await Community.findByPk(communityId);
  if (!community) throw new Error('Communauté introuvable');
  if (community.isPrivate) throw new Error('Cette communauté est privée, utilisez un code d\'invitation');

  const alreadyMember = await CommunityMember.findOne({ where: { communityId, userId } });
  if (alreadyMember) throw new Error('Vous êtes déjà membre de cette communauté');

  await CommunityMember.create({ communityId, userId, role: 'member' });
  return { message: 'Vous avez rejoint la communauté avec succès' };
};

// Rejoindre via code d'invitation
const joinByInviteCode = async (inviteCode, userId) => {
  const community = await Community.findOne({ where: { inviteCode } });
  if (!community) throw new Error('Code d\'invitation invalide');

  const alreadyMember = await CommunityMember.findOne({
    where: { communityId: community.id, userId }
  });
  if (alreadyMember) throw new Error('Vous êtes déjà membre de cette communauté');

  await CommunityMember.create({ communityId: community.id, userId, role: 'member' });
  return { message: `Vous avez rejoint "${community.name}" avec succès`, community };
};

// Mettre à jour une communauté (admin seulement)
const updateCommunity = async (communityId, userId, data) => {
  const community = await Community.findByPk(communityId);
  if (!community) throw new Error('Communauté introuvable');
  if (community.ownerId !== userId) throw new Error('Seul le propriétaire peut modifier cette communauté');

  const allowedFields = ['name', 'description', 'avatarUrl', 'isPrivate'];
  const updates = {};
  allowedFields.forEach(field => {
    if (data[field] !== undefined) updates[field] = data[field];
  });

  await community.update(updates);
  return community;
};

// Supprimer une communauté (admin seulement)
const deleteCommunity = async (communityId, userId) => {
  const community = await Community.findByPk(communityId);
  if (!community) throw new Error('Communauté introuvable');
  if (community.ownerId !== userId) throw new Error('Seul le propriétaire peut supprimer cette communauté');

  await CommunityMember.destroy({ where: { communityId } });
  await community.destroy();
  return { message: 'Communauté supprimée avec succès' };
};

// Quitter une communauté
const leaveCommunity = async (communityId, userId) => {
  const community = await Community.findByPk(communityId);
  if (!community) throw new Error('Communauté introuvable');
  if (community.ownerId === userId) throw new Error('Le propriétaire ne peut pas quitter sa propre communauté');

  const membership = await CommunityMember.findOne({ where: { communityId, userId } });
  if (!membership) throw new Error('Vous n\'êtes pas membre de cette communauté');

  await membership.destroy();
  return { message: 'Vous avez quitté la communauté' };
};

// Mes communautés
const getMyCommunities = async (userId) => {
  const memberships = await CommunityMember.findAll({
    where: { userId },
    include: [{ model: Community, as: 'community', include: [
      { model: User, as: 'owner', attributes: ['id', 'username', 'displayName'] },
      { model: CommunityMember, as: 'memberships', attributes: ['id'] },
    ]}],
  });

  return memberships.map(m => ({
    ...m.community.toJSON(),
    role: m.role,
    memberCount: m.community.memberships.length,
  }));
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