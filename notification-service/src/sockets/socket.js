// socket.js - Enhanced Socket.IO setup with error handling and security
let ioInstance = null;

function initSocket(server) {
  const { Server } = require('socket.io');
  
  ioInstance = new Server(server, {
    cors: { 
      origin: process.env.NODE_ENV === 'production' 
        ? process.env.CLIENT_URL || 'http://localhost:3000'
        : '*',
      methods: ['GET', 'POST'],
      credentials: true
    },
    pingTimeout: 60000,
    pingInterval: 25000
  });

  ioInstance.on('connection', (socket) => {
    console.log('Socket connected:', socket.id);

    // Subscribe to a room
    socket.on('subscribe', (room) => {
      if (!room || typeof room !== 'string') {
        console.warn('Invalid room:', room);
        return;
      }
      socket.join(room);
      console.log(`Socket ${socket.id} subscribed to room:`, room);
    });

    // Unsubscribe from a room
    socket.on('unsubscribe', (room) => {
      if (!room || typeof room !== 'string') {
        console.warn('Invalid room:', room);
        return;
      }
      socket.leave(room);
      console.log(`Socket ${socket.id} unsubscribed from room:`, room);
    });

    // Optional: Authentication
    socket.on('authenticate', ({ token }) => {
      try {
        // TODO: Implement your token verification logic
        // const userId = verifyToken(token);
        // if (userId) {
        //   socket.userId = userId;
        //   socket.join(`user:${userId}`);
        //   socket.emit('authenticated', { success: true });
        // } else {
        //   socket.emit('authenticated', { success: false });
        //   socket.disconnect();
        // }
        console.log('Authentication attempt with token:', token);
      } catch (error) {
        console.error('Authentication error:', error);
        socket.emit('authenticated', { success: false, error: 'Authentication failed' });
      }
    });

    // Handle errors
    socket.on('error', (error) => {
      console.error('Socket error:', error);
    });

    socket.on('disconnect', (reason) => {
      console.log(`Socket ${socket.id} disconnected:`, reason);
    });
  });

  return ioInstance;
}

// Emit event to specific room or broadcast to all
function emit(event, payload, room = null) {
  if (!ioInstance) {
    console.warn('Socket.IO not initialized. Call initSocket() first.');
    return false;
  }

  try {
    if (room) {
      ioInstance.to(room).emit(event, payload);
      console.log(`Emitted '${event}' to room '${room}'`);
    } else {
      ioInstance.emit(event, payload);
      console.log(`Broadcasted '${event}' to all clients`);
    }
    return true;
  } catch (error) {
    console.error('Socket emit error:', error);
    return false;
  }
}

// Emit to a specific user (requires authentication setup)
function emitToUser(userId, event, payload) {
  return emit(event, payload, `user:${userId}`);
}

// Broadcast to all except one socket
function broadcast(event, payload, excludeSocketId = null) {
  if (!ioInstance) {
    console.warn('Socket.IO not initialized');
    return false;
  }

  try {
    if (excludeSocketId) {
      ioInstance.except(excludeSocketId).emit(event, payload);
    } else {
      ioInstance.emit(event, payload);
    }
    return true;
  } catch (error) {
    console.error('Socket broadcast error:', error);
    return false;
  }
}

// Get all connected sockets count
function getConnectedCount() {
  if (!ioInstance) return 0;
  return ioInstance.sockets.sockets.size;
}

// Get sockets in a specific room
async function getSocketsInRoom(room) {
  if (!ioInstance) return [];
  try {
    const sockets = await ioInstance.in(room).fetchSockets();
    return sockets.map(socket => socket.id);
  } catch (error) {
    console.error('Error fetching room sockets:', error);
    return [];
  }
}

module.exports = { 
  initSocket, 
  emit, 
  emitToUser, 
  broadcast,
  getConnectedCount,
  getSocketsInRoom
};