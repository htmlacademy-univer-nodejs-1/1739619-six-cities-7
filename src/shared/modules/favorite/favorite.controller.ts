import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { inject, injectable } from 'inversify';
import { Logger } from '../../libs/logger/index.js';
import { BaseController, HttpError, HttpMethod, ValidateObjectIdMiddleware } from '../../libs/rest/index.js';
import { fillDTO } from '../../helpers/index.js';
import { Component } from '../../types/index.js';
import { OfferService } from '../offer/index.js';
import { OfferRdo } from '../offer/rdo/offer.rdo.js';
import { OfferSummaryRdo } from '../offer/rdo/offer-summary.rdo.js';
import { UserService } from '../user/index.js';
import { FavoriteService } from './favorite-service.interface.js';

@injectable()
export class FavoriteController extends BaseController {
  constructor(
    @inject(Component.Logger) logger: Logger,
    @inject(Component.FavoriteService) private readonly favoriteService: FavoriteService,
    @inject(Component.UserService) private readonly userService: UserService,
    @inject(Component.OfferService) private readonly offerService: OfferService,
  ) {
    super(logger);

    this.logger.info('Register routes for FavoriteController…');
    this.addRoute({ path: '/', method: HttpMethod.Get, handler: this.index });
    this.addRoute({
      path: '/:offerId',
      method: HttpMethod.Put,
      handler: this.create,
      middlewares: [new ValidateObjectIdMiddleware('offerId')],
    });
    this.addRoute({
      path: '/:offerId',
      method: HttpMethod.Delete,
      handler: this.delete,
      middlewares: [new ValidateObjectIdMiddleware('offerId')],
    });
  }

  private async getUserId(req: Request): Promise<string> {
    const userId = req.query.userId as string;
    if (!await this.userService.findById(userId)) {
      throw new HttpError(StatusCodes.NOT_FOUND, 'User not found', 'FavoriteController');
    }
    return userId;
  }

  public async index(req: Request, res: Response): Promise<void> {
    const userId = await this.getUserId(req);
    const offers = await this.favoriteService.findByUserId(userId);
    this.ok(res, fillDTO(OfferSummaryRdo, offers));
  }

  public async create(req: Request, res: Response): Promise<void> {
    const userId = await this.getUserId(req);
    const offerId = String(req.params.offerId);
    if (!await this.offerService.exists(offerId)) {
      throw new HttpError(StatusCodes.NOT_FOUND, 'Offer not found', 'FavoriteController.create');
    }
    const offer = await this.favoriteService.add({ user: userId, offer: offerId });
    this.ok(res, fillDTO(OfferRdo, offer));
  }

  public async delete(req: Request, res: Response): Promise<void> {
    const userId = await this.getUserId(req);
    const offer = await this.favoriteService.remove(userId, String(req.params.offerId));
    if (!offer) {
      throw new HttpError(StatusCodes.NOT_FOUND, 'Offer not found', 'FavoriteController.delete');
    }
    this.ok(res, fillDTO(OfferRdo, offer));
  }
}
