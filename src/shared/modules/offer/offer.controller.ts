import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { inject, injectable } from 'inversify';
import { fillDTO } from '../../helpers/index.js';
import { Logger } from '../../libs/logger/index.js';
import { BaseController, HttpError, HttpMethod } from '../../libs/rest/index.js';
import { City, Component } from '../../types/index.js';
import { OfferService } from './offer-service.interface.js';
import { CreateOfferRequest } from './create-offer-request.type.js';
import { UpdateOfferRequest } from './update-offer-request.type.js';
import { OfferRdo } from './rdo/offer.rdo.js';
import { OfferSummaryRdo } from './rdo/offer-summary.rdo.js';

@injectable()
export class OfferController extends BaseController {
  constructor(
    @inject(Component.Logger) logger: Logger,
    @inject(Component.OfferService) private readonly offerService: OfferService,
  ) {
    super(logger);

    this.logger.info('Register routes for OfferController…');
    this.addRoute({ path: '/', method: HttpMethod.Get, handler: this.index });
    this.addRoute({ path: '/', method: HttpMethod.Post, handler: this.create });
    this.addRoute({ path: '/premium', method: HttpMethod.Get, handler: this.premium });
    this.addRoute({ path: '/:offerId', method: HttpMethod.Get, handler: this.show });
    this.addRoute({ path: '/:offerId', method: HttpMethod.Patch, handler: this.update });
    this.addRoute({ path: '/:offerId', method: HttpMethod.Delete, handler: this.delete });
  }

  public async index(req: Request, res: Response): Promise<void> {
    const count = req.query.limit === undefined ? undefined : Number(req.query.limit);
    const offers = await this.offerService.find(count);
    const responseData = fillDTO(OfferSummaryRdo, offers);
    this.ok(res, responseData);
  }

  public async premium(req: Request, res: Response): Promise<void> {
    const offers = await this.offerService.findPremiumByCity(req.query.city as City);
    const responseData = fillDTO(OfferSummaryRdo, offers);
    this.ok(res, responseData);
  }

  public async show(req: Request, res: Response): Promise<void> {
    const offer = await this.offerService.findById(String(req.params.offerId));
    if (!offer) {
      throw new HttpError(StatusCodes.NOT_FOUND, 'Offer not found', 'OfferController.show');
    }
    this.ok(res, fillDTO(OfferRdo, offer));
  }

  public create(_req: CreateOfferRequest, _res: Response): void {
    throw new HttpError(StatusCodes.NOT_IMPLEMENTED, 'Offer creation requires authorization', 'OfferController.create');
  }

  public update(_req: UpdateOfferRequest, _res: Response): void {
    throw new HttpError(StatusCodes.NOT_IMPLEMENTED, 'Offer updates require authorization', 'OfferController.update');
  }

  public delete(_req: Request, _res: Response): void {
    throw new HttpError(StatusCodes.NOT_IMPLEMENTED, 'Offer deletion requires authorization', 'OfferController.delete');
  }
}
