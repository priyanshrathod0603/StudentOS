import type { Request, Response, NextFunction } from 'express';
import { BaseController } from '../../../controllers/shared/base.controller';
import { AuthService } from '../service/auth.service';

export class AuthController extends BaseController {
  constructor(private readonly service = new AuthService()) { super(); }

  register = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.register(req.body);
      return this.created(res, data);
    } catch (error) {
      next(error);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.login(req.body);
      return this.ok(res, data);
    } catch (error) {
      next(error);
    }
  };

  forgotPassword = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.forgotPassword(req.body);
      return this.ok(res, data);
    } catch (error) {
      next(error);
    }
  };

  verifyRecoveryAnswer = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.verifyRecoveryAnswer(req.body, req.user?.uid ?? '');
      return this.ok(res, data);
    } catch (error) {
      next(error);
    }
  };
}
