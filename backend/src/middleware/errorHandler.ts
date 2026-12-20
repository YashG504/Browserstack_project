import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env.js';

export class AppError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode = 500) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
  }
}

export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}

export function errorHandler(err: Error, req: Request, res: Response, _next: NextFunction): void {
  const statusCode = err instanceof AppError ? err.statusCode : 500;
  const timestamp = new Date().toISOString();

  console.error(
    `\n[ERROR] ${timestamp} | ${req.method} ${req.originalUrl} | Status ${statusCode}\n` +
      `Message: ${err.message}\n` +
      (env.nodeEnv === 'development' && err.stack ? `Stack:\n${err.stack}\n` : ''),
  );

  res.status(statusCode).json({
    success: false,
    error: {
      message: err.message || 'Internal Server Error',
      statusCode,
      ...(env.nodeEnv === 'development' && err.stack ? { stack: err.stack } : {}),
    },
  });
}
