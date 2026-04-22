require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { syncDatabase } = require('./models/index');

const authRoutes = require('./modules/auth/auth.routes');
const userRoutes = require('./modules/users/user.routes');
const communityRoutes = require('./modules/communities/community.routes');
const channelRoutes = require('./modules/channels/channel.routes');
const app = express();
const postRoutes = require('./modules/posts/post.routes');

app.use(helmet());
app.use(cors());
app.use(express.json());

// Connexion base de données
syncDatabase();

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/communities', communityRoutes);
app.use('/api/communities/:communityId/channels', channelRoutes);
app.use('/api/posts', postRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Serveur en ligne' });
});

module.exports = app;
