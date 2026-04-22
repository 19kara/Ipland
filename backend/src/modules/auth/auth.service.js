const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../../models/index');

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
};

const register = async ({ email, password, username, displayName }) => {
  // Vérifier si l'email ou username existe déjà
  const existingUser = await User.findOne({ where: { email } });
  if (existingUser) throw new Error('Cet email est déjà utilisé');

  const existingUsername = await User.findOne({ where: { username } });
  if (existingUsername) throw new Error('Ce nom d\'utilisateur est déjà pris');

  // Hasher le mot de passe
  const hashedPassword = await bcrypt.hash(password, 12);

  // Créer l'utilisateur
  const user = await User.create({
    email,
    password: hashedPassword,
    username,
    displayName: displayName || username,
  });

  const token = generateToken(user.id);

  return {
    token,
    user: {
      id: user.id,
      email: user.email,
      username: user.username,
      displayName: user.displayName,
      academicStatus: user.academicStatus,
    },
  };
};

const login = async ({ email, password }) => {
  // Trouver l'utilisateur
  const user = await User.findOne({ where: { email } });
  if (!user) throw new Error('Email ou mot de passe incorrect');

  // Vérifier le mot de passe
  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) throw new Error('Email ou mot de passe incorrect');

  // Mettre à jour le statut en ligne
  await user.update({ isOnline: true });

  const token = generateToken(user.id);

  return {
    token,
    user: {
      id: user.id,
      email: user.email,
      username: user.username,
      displayName: user.displayName,
      academicStatus: user.academicStatus,
    },
  };
};

const logout = async (userId) => {
  await User.update({ isOnline: false }, { where: { id: userId } });
  return { message: 'Déconnexion réussie' };
};

module.exports = { register, login, logout };