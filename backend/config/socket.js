const jwt = require('jsonwebtoken');

module.exports = (io) => {
  // Authentication middleware for socket
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      next();
    } catch (err) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    console.log('New client connected:', socket.userId);

    // Join user to their personal room
    socket.join(socket.userId);

    // Handle joining video room for live comments
    socket.on('join-video', (videoId) => {
      socket.join(`video-${videoId}`);
    });

    socket.on('leave-video', (videoId) => {
      socket.leave(`video-${videoId}`);
    });

    // Handle new comment
    socket.on('new-comment', (data) => {
      io.to(`video-${data.videoId}`).emit('comment-added', data);
    });

    // Handle typing in chat
    socket.on('typing', (data) => {
      socket.to(data.to).emit('user-typing', {
        from: socket.userId,
        typing: data.typing
      });
    });

    // Handle chat messages
    socket.on('send-message', (data) => {
      io.to(data.to).emit('receive-message', {
        from: socket.userId,
        message: data.message,
        timestamp: new Date()
      });
    });

    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.userId);
    });
  });
};