/**
 * Application-level error carrying an HTTP status code.
 * Thrown inside services and translated to a JSON response by the
 * global error handler.
 */
class ApiError extends Error {
  statusCode: number;

  constructor(statusCode: number, message: string, stack = '') {
    super(message);
    this.statusCode = statusCode;
    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

export default ApiError;
