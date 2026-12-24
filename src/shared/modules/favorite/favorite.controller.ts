import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { inject, injectable } from 'inversify';
import { Logger } from '../../libs/logger/index.js';
import { BaseController, HttpError, HttpMethod, PrivateRouteMiddleware, ValidateObjectIdMiddleware } from '../../libs/rest/index.js';
import { fillDTO } from '../../helpers/index.js';
import { Component } from '../../types/index.js';
import { OfferRdo, OfferSummaryRdo } from '../offer/index.js';
import { FavoriteService } from './favorite-service.interface.js';

@injectable()
export class FavoriteController extends BaseController {
  constructor(
    @inject(Component.Logger) logger: Logger,
    @inject(Component.FavoriteService) private readonly favoriteService: FavoriteService,
  ) {
    super(logger);

    this.logger.logInfo('Register routes for FavoriteController…');
    this.addRoute({
      path: '/',
      method: HttpMethod.Get,
      handler: this.index,
      middlewares: [new PrivateRouteMiddleware()],
    });
    this.addRoute({
      path: '/:offerId',
      method: HttpMethod.Put,
      handler: this.create,
      middlewares: [
        new PrivateRouteMiddleware(),
        new ValidateObjectIdMiddleware('offerId'),
      ],
    });
    this.addRoute({
      path: '/:offerId',
      method: HttpMethod.Delete,
      handler: this.deleteOffer,
      middlewares: [
        new PrivateRouteMiddleware(),
        new ValidateObjectIdMiddleware('offerId'),
      ],
    });
  }

  public async index(req: Request, res: Response): Promise<void> {
    const userId = req.tokenPayload.id;
    const offers = await this.favoriteService.findByUserId(userId);
    this.sendOk(res, fillDTO(OfferSummaryRdo, offers));
  }

  public async create(req: Request, res: Response): Promise<void> {
    const userId = req.tokenPayload.id;
    const offerId = String(req.params.offerId);
    const offer = await this.favoriteService.add({ user: userId, offer: offerId });
    this.sendOk(res, fillDTO(OfferRdo, offer));
  }

  public async deleteOffer(req: Request, res: Response): Promise<void> {
    const userId = req.tokenPayload.id;
    const offer = await this.favoriteService.remove(userId, String(req.params.offerId));
    if (!offer) {
      throw new HttpError(StatusCodes.NOT_FOUND, 'Offer not found', 'FavoriteController.deleteOffer');
    }
    this.sendOk(res, fillDTO(OfferRdo, offer));
  }
}
