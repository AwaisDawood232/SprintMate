import { io } from 'socket.io-client';

let socket = null;

// Opens the real-time connection once (the login cookie is sent automatically).
export const connectSocket = () => {
  if (!socket) socket = io({ withCredentials: true });
  return socket;
};

// Closes the real-time connection (used on logout).
export const disconnectSocket = () => {
  socket?.disconnect();
  socket = null;
};


