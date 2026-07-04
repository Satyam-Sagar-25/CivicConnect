import fs from 'fs';
import path from 'path';

/**
 * Global error handler middleware
 */
export const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    const messages = Object.values(err.errors).map((e) => e.message);
    message = messages.join(', ');
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue)[0];
    if (field === 'email') {
      message = 'An account with this email address already exists.';
    } else if (field === 'firebaseUid') {
      message = 'This authentication account is already registered.';
    } else {
      message = `Duplicate value for ${field}. Please use another value.`;
    }
  }

  // Mongoose cast error (invalid ObjectId)
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  }

  // Multer file size error
  if (err.code === 'LIMIT_FILE_SIZE') {
    statusCode = 400;
    message = 'File too large. Maximum size is 10MB.';
  }

  console.error(`❌ [${statusCode}] ${message}`, err.stack ? `\n${err.stack}` : '');

  // Log error to a file for debugging
  try {
    const logPath = path.join(process.cwd(), 'error.log');
    const logMessage = `[${new Date().toISOString()}] [${statusCode}] ${message}\n${err.stack || ''}\n\n`;
    fs.appendFileSync(logPath, logMessage);
  } catch (logErr) {
    console.error('Failed to write to error.log:', logErr.message);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

/**
 * Async handler wrapper to avoid try-catch in every controller
 */
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
