import type { NextFunction, Request, Response } from 'express';

const DEFAULT_PROFILE_ID = '379cbc14-b45a-4d13-9c2e-95d9f6c755b9';
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const authenticate = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Missing authorization header' } });
    return;
  }

  const token = authHeader.replace(/^Bearer\s+/i, '').trim();
  const uid = UUID_REGEX.test(token) ? token : DEFAULT_PROFILE_ID;

  req.user = { uid, email: 'student@studentos.local' };
  next();
};
