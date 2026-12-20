import { io, type Socket } from 'socket.io-client';

const SOCKET_URL =
  (import.meta.env.VITE_SOCKET_URL as string | undefined) ?? 'http://localhost:5001';

export function createSocket(): Socket {
  return io(SOCKET_URL, {
    autoConnect: true,
    transports: ['websocket', 'polling'],
  });
}
