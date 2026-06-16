import { io } from 'socket.io-client';

// Use relative path in production, or localhost:5001 in dev
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL 
  ? import.meta.env.VITE_SOCKET_URL 
  : import.meta.env.PROD 
    ? '/' 
    : 'http://localhost:5001';

export const socket = io(SOCKET_URL, {
  autoConnect: false, // Connect manually after auth
  auth: {
    token: null
  }
});

export const connectSocket = (token) => {
  if (token) {
    socket.auth.token = token;
    if (!socket.connected) {
      socket.connect();
    }
  }
};

export const disconnectSocket = () => {
  if (socket.connected) {
    socket.disconnect();
  }
};
