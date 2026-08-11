import { NextFunction, Request, RequestHandler, Response } from 'express';

/**
 * Wraps an async route handler and forwards any rejected promise
 * to the global error handler — removes repetitive try/catch blocks.
 */
const catchAsync =
  (fn: RequestHandler): RequestHandler =>
  (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch((error) => next(error));
  };

export default catchAsync;
