import type { Server as HttpServer } from 'node:http';
import { Server as SocketIOServer } from 'socket.io';
import { env } from '../config/env.js';

export function initSocket(httpServer: HttpServer): SocketIOServer {
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: env.corsOrigin,
      methods: ['GET', 'POST'],
    },
  });

  io.on('connection', (socket) => {
    console.info(`[Socket.IO] Client connected: ${socket.id}`);

    socket.on('ping', (payload: unknown) => {
      socket.emit('pong', {
        receivedAt: new Date().toISOString(),
        payload: payload ?? null,
      });
    });

    socket.on('disconnect', (reason) => {
      console.info(`[Socket.IO] Client disconnected: ${socket.id} (${reason})`);
    });
  });

  return io;
}
