const { User } = require('../../models/index');

const getProfile = async (userId) => {
  const user = await User.findByPk(userId, {
    attributes: { exclude: ['password'] },
  });
  if (!user) throw new Error('Utilisateur introuvable');
  return user;
};

const updateProfile = async (userId, data) => {
  const allowedFields = ['displayName', 'bio', 'avatarUrl', 'academicStatus'];
  const updates = {};

  allowedFields.forEach((field) => {
    if (data[field] !== undefined) updates[field] = data[field];
  });

  const user = await User.findByPk(userId);
  if (!user) throw new Error('Utilisateur introuvable');

  await user.update(updates);

  const updated = await User.findByPk(userId, {
    attributes: { exclude: ['password'] },
  });

  return updated;
};

const getUserByUsername = async (username) => {
  const user = await User.findOne({
    where: { username },
    attributes: { exclude: ['password', 'email'] },
  });
  if (!user) throw new Error('Utilisateur introuvable');
  return user;
};

module.exports = { getProfile, updateProfile, getUserByUsername };