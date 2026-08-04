import type { NextFunction, Request, Response } from 'express';

export const rateLimit = (_limit: number) => (req: Request, res: Response, next: NextFunction) => {
  void req;
  next();
};
