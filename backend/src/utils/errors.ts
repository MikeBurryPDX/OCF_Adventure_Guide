export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;
  public readonly details?: any;

  constructor(message: string, statusCode: number = 500, details?: any) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    this.details = details;

    Error.captureStackTrace(this, this.constructor);
  }
}

export const errorHandler = (err: Error | AppError, req: any, res: any, next: any) => {
  let error = err;

  if (!(error instanceof AppError)) {
    // Convert non-AppError to AppError
    const statusCode = (error as any).statusCode || 500;
    const message = error.message || 'Internal server error';
    error = new AppError(message, statusCode);
  }

  const appError = error as AppError;

  // Log error
  console.error('Error:', {
    message: appError.message,
    statusCode: appError.statusCode,
    stack: appError.stack,
    details: appError.details
  });

  // Send error response
  res.status(appError.statusCode).json({
    success: false,
    error: {
      message: appError.message,
      statusCode: appError.statusCode,
      ...(process.env.NODE_ENV === 'development' && {
        stack: appError.stack,
        details: appError.details
      })
    }
  });
};