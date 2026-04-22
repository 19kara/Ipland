const jwt = require('jsonwebtoken');
const { User, Message, Channel, CommunityMember } = require('./models/index');

const initSocket = (io) => {

  // Middleware d'authentification Socket
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) return next(new Error('Token manquant'));

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findByPk(decoded.id, {
        attributes: { exclude: ['password'] },
      });

      if (!user) return next(new Error('Utilisateur introuvable'));

      socket.user = user;
      next();
    } catch (error) {
      next(new Error('Token invalide'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`🟢 Connecté : ${socket.user.username}`);

    // Rejoindre un salon
    socket.on('join_channel', async ({ channelId }) => {
      try {
        const channel = await Channel.findByPk(channelId);
        if (!channel) return socket.emit('error', { message: 'Salon introuvable' });

        // Vérifier que l'utilisateur est membre de la communauté
        const isMember = await CommunityMember.findOne({
          where: { communityId: channel.communityId, userId: socket.user.id },
        });
        if (!isMember) return socket.emit('error', { message: 'Accès refusé' });

        socket.join(`channel:${channelId}`);
        socket.emit('joined_channel', { channelId, message: `Vous avez rejoint le salon` });
        console.log(`📢 ${socket.user.username} a rejoint channel:${channelId}`);
      } catch (error) {
        socket.emit('error', { message: error.message });
      }
    });

    // Quitter un salon
    socket.on('leave_channel', ({ channelId }) => {
      socket.leave(`channel:${channelId}`);
      console.log(`👋 ${socket.user.username} a quitté channel:${channelId}`);
    });

    // Envoyer un message en temps réel
    socket.on('send_message', async ({ channelId, content }) => {
      try {
        if (!content || !content.trim()) return socket.emit('error', { message: 'Message vide' });

        const channel = await Channel.findByPk(channelId);
        if (!channel) return socket.emit('error', { message: 'Salon introuvable' });

        // Vérifier membership
        const isMember = await CommunityMember.findOne({
          where: { communityId: channel.communityId, userId: socket.user.id },
        });
        if (!isMember) return socket.emit('error', { message: 'Accès refusé' });

        // Sauvegarder en base de données
        const message = await Message.create({
          channelId,
          userId: socket.user.id,
          content: content.trim(),
        });

        // Construire la réponse complète
        const fullMessage = {
          id: message.id,
          content: message.content,
          isEdited: message.isEdited,
          createdAt: message.createdAt,
          author: {
            id: socket.user.id,
            username: socket.user.username,
            displayName: socket.user.displayName,
            avatarUrl: socket.user.avatarUrl,
          },
        };

        // Diffuser à tous les membres du salon
        io.to(`channel:${channelId}`).emit('new_message', fullMessage);

      } catch (error) {
        socket.emit('error', { message: error.message });
      }
    });

    // Notification de frappe
    socket.on('typing', ({ channelId }) => {
      socket.to(`channel:${channelId}`).emit('user_typing', {
        userId: socket.user.id,
        username: socket.user.username,
      });
    });

    // Arrêt de frappe
    socket.on('stop_typing', ({ channelId }) => {
      socket.to(`channel:${channelId}`).emit('user_stop_typing', {
        userId: socket.user.id,
      });
    });

    // Déconnexion
    socket.on('disconnect', () => {
      console.log(`🔴 Déconnecté : ${socket.user.username}`);
    });
  });
};

module.exports = { initSocket };