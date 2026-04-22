const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Community = sequelize.define('Community', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  slug: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  description: {
    type: DataTypes.TEXT,
  },
  avatarUrl: {
    type: DataTypes.STRING,
  },
  isPrivate: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  inviteCode: {
    type: DataTypes.STRING,
    unique: true,
  },
  ownerId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
}, {
  tableName: 'communities',
  timestamps: true,
});

module.exports = Community;