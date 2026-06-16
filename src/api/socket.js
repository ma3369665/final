import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL
  || (import.meta.env.PROD ? '/' : 'http://localhost:5000');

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
