export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;
  public readonly details?: unknown;

  constructor(message: string, statusCode: number = 500, details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    this.details = details;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: unknown) {
    super(message, 400, details);
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string) {
    super(`${resource} not found`, 404);
  }
}

export class ExternalServiceError extends AppError {
  constructor(service: string, message: string, details?: unknown) {
    super(`External service error [${service}]: ${message}`, 502, details);
  }
}

export class ScraperError extends AppError {
  constructor(platform: string, message: string, details?: unknown) {
    super(`Scraper error [${platform}]: ${message}`, 503, details);
  }
}

/**
 * Express error handler middleware factory.
 * Attach as the last middleware in the Express app.
 */
export function createErrorHandler(logger: { error: (msg: string, meta?: unknown) => void }) {
  return (
    err: Error,
    _req: unknown,
    res: { status: (code: number) => { json: (body: unknown) => void } },
    _next: unknown,
  ) => {
    if (err instanceof AppError) {
      logger.error(err.message, { statusCode: err.statusCode, details: err.details });
      res.status(err.statusCode).json({
        error: err.constructor.name,
        message: err.message,
        statusCode: err.statusCode,
        details: err.details,
      });
    } else {
      logger.error('Unhandled error', { error: err.message, stack: err.stack });
      res.status(500).json({
        error: 'InternalServerError',
        message: 'An unexpected error occurred',
        statusCode: 500,
      });
    }
  };
}
