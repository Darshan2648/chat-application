const User = require('./models/User');
const Message = require('./models/Message');

module.exports = function(io) {
  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    // Initial setup: User logs in, connects socket
    socket.on('register', async (userId) => {
      socket.userId = userId;
      // Mark user as online
      await User.findByIdAndUpdate(userId, { status: 'online', socketId: socket.id });
      // Broadcast to everyone that the user is online
      io.emit('presence_update', { userId, status: 'online' });
    });

    socket.on('join_room', (roomId) => {
      socket.join(roomId);
      console.log(`User ${socket.id} joined room ${roomId}`);
    });

    socket.on('leave_room', (roomId) => {
      socket.leave(roomId);
      console.log(`User ${socket.id} left room ${roomId}`);
    });

    socket.on('send_message', async (data) => {
      const { roomId, senderId, content } = data;
      const message = new Message({
        room: roomId,
        sender: senderId,
        content
      });
      await message.save();
      const populatedMessage = await message.populate('sender', 'username');
      
      io.to(roomId).emit('receive_message', populatedMessage);
    });

    socket.on('typing', ({ roomId, username }) => {
      socket.to(roomId).emit('typing_status', { username, isTyping: true });
    });

    socket.on('stop_typing', ({ roomId, username }) => {
      socket.to(roomId).emit('typing_status', { username, isTyping: false });
    });

    socket.on('disconnect', async () => {
      console.log('User disconnected:', socket.id);
      if (socket.userId) {
        await User.findByIdAndUpdate(socket.userId, { 
          status: 'offline', 
          lastSeen: new Date(),
          socketId: null
        });
        io.emit('presence_update', { userId: socket.userId, status: 'offline' });
      }
    });
  });
};
