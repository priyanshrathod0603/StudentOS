import type { Request, Response, NextFunction } from 'express';
import { BaseController } from '../../../controllers/shared/base.controller';
import { ProfileService } from '../service/profile.service';

export class ProfileController extends BaseController {
  constructor(private readonly service = new ProfileService()) { super(); }

  me = async (req: Request, res: Response, next: NextFunction) => {
    try { const profileId = req.user?.uid ?? ''; const data = await this.service.me(profileId); return this.ok(res, data); } catch (error) { next(error); }
  };

  update = async (req: Request, res: Response, next: NextFunction) => {
    try { const profileId = req.user?.uid ?? ''; const data = await this.service.update(profileId, req.body); return this.ok(res, data); } catch (error) { next(error); }
  };
}
