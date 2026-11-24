import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Project from '../models/Project.js';

let io = null;

// Reads one cookie value from the raw Cookie header.
const readCookie = (header = '', name) => {
  const part = header.split(';').map((s) => s.trim()).find((s) => s.startsWith(`${name}=`));
  return part ? decodeURIComponent(part.slice(name.length + 1)) : null;
};

// Starts Socket.io on the HTTP server; each user joins a private room and one room per project.
export const initSockets = (server) => {
  io = new Server(server, { cors: { origin: process.env.CLIENT_URL, credentials: true } });

  // Rejects connections that do not carry a valid login cookie.
  io.use(async (socket, next) => {
    try {
      const token = readCookie(socket.handshake.headers.cookie, 'token');
      if (!token) return next(new Error('Not authenticated'));
      const { id } = jwt.verify(token, process.env.JWT_SECRET);
      if (!(await User.exists({ _id: id }))) return next(new Error('User no longer exists'));
      socket.userId = id;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  // Puts a freshly connected user into their own room and all of their project rooms.
  io.on('connection', async (socket) => {
    socket.join(`user:${socket.userId}`);
    const projectIds = await Project.find({ 'members.user': socket.userId }).distinct('_id');
    projectIds.forEach((id) => socket.join(`project:${id}`));
  });
};

// Sends an event to every open browser tab of one user.
export const emitToUser = (userId, event, payload) => io?.to(`user:${userId}`).emit(event, payload);

// Sends an event to everyone currently watching a project.
export const emitToProject = (projectId, event, payload) => io?.to(`project:${projectId}`).emit(event, payload);

// Adds all open tabs of a user to a project room (used when they join or create a project).
export const joinProject = (userId, projectId) => io?.in(`user:${userId}`).socketsJoin(`project:${projectId}`);

// Removes all open tabs of a user from a project room (used when they leave a project).
export const leaveProject = (userId, projectId) => io?.in(`user:${userId}`).socketsLeave(`project:${projectId}`);


