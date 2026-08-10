import type { Request, Response, NextFunction } from 'express';
import { BaseController } from '../../../controllers/shared/base.controller';
import { FinanceAccountService } from '../service/finance-accounts.service';

export class FinanceAccountController extends BaseController {
  constructor(private readonly service = new FinanceAccountService()) {
    super();
  }

  list = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const profileId = req.user?.uid ?? '';
      const data = await this.service.list(profileId);
      return this.ok(res, data);
    } catch (error) {
      next(error);
    }
  };

  get = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const profileId = req.user?.uid ?? '';
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const data = await this.service.get(id, profileId);
      return this.ok(res, data);
    } catch (error) {
      next(error);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const profileId = req.user?.uid ?? '';
      const data = await this.service.create(req.body, profileId);
      return this.created(res, data);
    } catch (error) {
      next(error);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const profileId = req.user?.uid ?? '';
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const data = await this.service.update(id, profileId, req.body);
      return this.ok(res, data);
    } catch (error) {
      next(error);
    }
  };

  remove = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const profileId = req.user?.uid ?? '';
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      await this.service.remove(id, profileId);
      return this.deleted(res);
    } catch (error) {
      next(error);
    }
  };
}