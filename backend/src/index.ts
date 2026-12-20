import http from 'node:http';
import cors from 'cors';
import express from 'express';
import { connectDatabase } from './config/db.js';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { requestLogger } from './middleware/requestLogger.js';
import { apiRouter } from './routes/index.js';
import { initSocket } from './socket/index.js';

const app = express();

app.use(
  cors({
    origin: env.corsOrigin,
    credentials: true,
  }),
);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);

app.use('/api', apiRouter);

app.use(notFoundHandler);
app.use(errorHandler);

const server = http.createServer(app);
initSocket(server);

async function startServer(): Promise<void> {
  await connectDatabase();

  server.listen(env.port, () => {
    console.info(`[Server] Running on http://localhost:${env.port} (${env.nodeEnv})`);
  });
}

process.on('unhandledRejection', (reason) => {
  console.error('[Process] Unhandled Rejection:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('[Process] Uncaught Exception:', error);
  process.exit(1);
});

startServer().catch((error) => {
  console.error('[Server] Startup failed:', error);
  process.exit(1);
});
