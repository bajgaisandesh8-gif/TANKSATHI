import { z, ZodError } from 'zod';
import { env } from '../config/env.js';

const POSTGRES_ERROR_MAP = {
  '23505': { status: 409, code: 'DUPLICATE_RECORD', message: 'Record already exists' },
  '23503': { status: 400, code: 'INVALID_REFERENCE', message: 'Referenced record does not exist' },
  '23514': { status: 400, code: 'CONSTRAINT_VIOLATION', message: 'Input violates database constraints' },
  '23502': { status: 400, code: 'MISSING_REQUIRED_FIELD', message: 'Required database field is missing' },
  '22P02': { status: 400, code: 'INVALID_INPUT_FORMAT', message: 'Invalid identifier or value format' },
  '42501': { status: 403, code: 'FORBIDDEN', message: 'Insufficient database permissions' },
  PGRST116: { status: 404, code: 'RESOURCE_NOT_FOUND', message: 'Requested record not found' },
};

export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Route ${req.method} ${req.originalUrl} not found`,
    },
  });
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Request validation failed',
        details: z.flattenError(err).fieldErrors,
      },
    });
  }

  const dbMapped = err?.code ? POSTGRES_ERROR_MAP[err.code] : null;
  if (dbMapped) {
    return res.status(dbMapped.status).json({
      success: false,
      error: {
        code: dbMapped.code,
        message: dbMapped.message,
      },
    });
  }

  const statusCode = err.statusCode || err.status || 500;
  const isServerError = statusCode >= 500;

  if (isServerError) {
    console.error(err);
  }

  return res.status(statusCode).json({
    success: false,
    error: {
      code: err.code || (isServerError ? 'INTERNAL_SERVER_ERROR' : 'REQUEST_ERROR'),
      message:
        isServerError && env.NODE_ENV === 'production'
          ? 'An unexpected error occurred'
          : err.message || 'An unexpected error occurred',
    },
  });
}
