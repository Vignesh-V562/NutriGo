import { io } from 'socket.io-client';
import { API_BASE_URL } from '../config/api.config';

// Clean '/api' from the endpoint to target the root WebSocket server
const socketUrl = API_BASE_URL.endsWith('/api')
  ? API_BASE_URL.slice(0, -4)
  : API_BASE_URL;

const socket = io(socketUrl, {
  autoConnect: false, // Allow components to connect on demand
  withCredentials: true
});

export default socket;
