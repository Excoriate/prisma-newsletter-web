import type { ErrorHandler } from 'hono';
import { HTTPException } from 'hono/http-exception';

// Custom error classes
export class NotFoundError extends Error {
  constructor(message = 'Resource not found') {
    super(message);
    this.name = 'NotFoundError';
  }
}

export class ValidationError extends Error {
  constructor(
    message = 'Validation failed',
    public issues?: Array<{ path: string[]; message: string }>,
  ) {
    super(message);
    this.name = 'ValidationError';
  }
}

export const errorHandler: ErrorHandler = (err, c) => {
  console.error('API Error:', err);

  // Handle custom errors
  if (err instanceof NotFoundError) {
    return c.json({ error: err.message }, 404);
  }

  if (err instanceof ValidationError) {
    return c.json({ error: err.message, issues: err.issues }, 400);
  }

  // Handle Hono HTTP exceptions
  if (err instanceof HTTPException) {
    return c.json({ error: err.message }, err.status);
  }

  // Handle unexpected errors FIXME:  When testing the API's, I notice some 'expected' errors where treated as unexpected errors. Couldn't tackle it on time!
  return c.json({ error: 'Internal server error' }, 500);
};

export default errorHandler;
