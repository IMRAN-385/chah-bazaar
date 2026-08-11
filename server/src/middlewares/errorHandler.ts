import { Prisma } from '@prisma/client';
import { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import config from '../config';
import ApiError from '../utils/ApiError';

/**
 * Central global error handler.
 * Converts ApiError, Zod validation errors, Prisma errors and unknown
 * errors into one consistent JSON error shape.
 */
const globalErrorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  let statusCode = 500;
  let message = 'Something went wrong';
  let errorMessages: { path: string; message: string }[] = [];

  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
    errorMessages = [{ path: '', message: err.message }];
  } else if (err instanceof ZodError) {
    statusCode = 400;
    message = 'Validation error';
    errorMessages = err.errors.map((issue) => ({
      path: issue.path.join('.'),
      message: issue.message,
    }));
  } else if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      statusCode = 409;
      message = 'Duplicate value violates a unique constraint';
      const target = Array.isArray(err.meta?.target)
        ? (err.meta?.target as string[]).join(', ')
        : 'field';
      errorMessages = [{ path: target, message: `A record with this ${target} already exists` }];
    } else if (err.code === 'P2025') {
      statusCode = 404;
      message = 'Record not found';
      errorMessages = [{ path: '', message: 'The requested record does not exist' }];
    } else if (err.code === 'P2003') {
      statusCode = 400;
      message = 'Invalid reference: the related record does not exist';
      errorMessages = [{ path: '', message: err.message }];
    } else {
      statusCode = 400;
      message = 'Database request error';
      errorMessages = [{ path: '', message: err.message }];
    }
  } else if (err instanceof Prisma.PrismaClientValidationError) {
    statusCode = 400;
    message = 'Invalid database query';
    errorMessages = [{ path: '', message: 'The database query is malformed' }];
  } else if (err instanceof Prisma.PrismaClientInitializationError) {
    statusCode = 503;
    message = 'Database connection failed';
    errorMessages = [{ path: '', message: 'The database server is unreachable' }];
  } else if (err instanceof Error) {
    statusCode = 500;
    message = err.message || 'Something went wrong';
    errorMessages = [{ path: '', message: err.message }];
  }

  res.status(statusCode).json({
    success: false,
    message,
    errorMessages,
    ...(config.nodeEnv === 'development' && { stack: err?.stack }),
  });
};

export default globalErrorHandler;
