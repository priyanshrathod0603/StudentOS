import type { ErrorRequestHandler, NextFunction, Request, Response } from 'express';

export const errorHandler: ErrorRequestHandler = (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[Backend Error Handler]:', err);

  if (err && typeof err === 'object') {
    const errorObj = err as Record<string, unknown>;
    
    // Check if it's a Supabase/Postgrest Error or standard Error
    const message = (errorObj.message || errorObj.error_description || 'An unexpected error occurred') as string;
    const code = (errorObj.code || 'BAD_REQUEST') as string;
    const status = (typeof errorObj.status === 'number' ? errorObj.status : 400);

    res.status(status).json({
      success: false,
      error: {
        code,
        message,
        details: errorObj.details || null,
      },
    });
    return;
  }

  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: typeof err === 'string' ? err : 'Internal server error',
    },
  });
};
