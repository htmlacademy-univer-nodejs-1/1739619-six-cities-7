import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { inject, injectable } from 'inversify';
import { fillDTO } from '../../helpers/index.js';
import { Logger } from '../../libs/logger/index.js';
import {
  BaseController,
  DocumentExistsMiddleware,
  HttpError,
  HttpMethod,
  PrivateRouteMiddleware,
  ValidateDtoMiddleware,
  ValidateObjectIdMiddleware,
} from '../../libs/rest/index.js';
import { City, Component } from '../../types/index.js';
import { CommentRdo, CommentService } from '../comment/index.js';
import { OfferService } from './offer-service.interface.js';
import { CreateOfferRequest } from './create-offer-request.type.js';
import { UpdateOfferRequest } from './update-offer-request.type.js';
import { OfferRdo } from './rdo/offer.rdo.js';
import { OfferSummaryRdo } from './rdo/offer-summary.rdo.js';
import { ParamOfferId } from './param-offerid.type.js';
import { CreateOfferRequestDto } from './dto/create-offer-request.dto.js';
import { UpdateOfferDto } from './dto/update-offer.dto.js';
import { OfferOwnerMiddleware } from './middleware/offer-owner.middleware.js';

@injectable()
export class OfferController extends BaseController {
  constructor(
    @inject(Component.Logger) logger: Logger,
    @inject(Component.OfferService) private readonly offerService: OfferService,
    @inject(Component.CommentService) private readonly commentService: CommentService,
  ) {
    super(logger);

    this.logger.logInfo('Register routes for OfferController…');
    this.addRoute({ path: '/', method: HttpMethod.Get, handler: this.index });
    this.addRoute({
      path: '/',
      method: HttpMethod.Post,
      handler: this.create,
      middlewares: [
        new PrivateRouteMiddleware(),
        new ValidateDtoMiddleware(CreateOfferRequestDto.schema),
      ],
    });
    this.addRoute({ path: '/premium', method: HttpMethod.Get, handler: this.premium });
    this.addRoute({
      path: '/:offerId',
      method: HttpMethod.Get,
      handler: this.show,
      middlewares: [
        new ValidateObjectIdMiddleware('offerId'),
      ],
    });
    this.addRoute({
      path: '/:offerId',
      method: HttpMethod.Patch,
      handler: this.update,
      middlewares: [
        new PrivateRouteMiddleware(),
        new ValidateObjectIdMiddleware('offerId'),
        new ValidateDtoMiddleware(UpdateOfferDto.schema),
        new OfferOwnerMiddleware(this.offerService),
      ],
    });
    this.addRoute({
      path: '/:offerId',
      method: HttpMethod.Delete,
      handler: this.remove,
      middlewares: [
        new PrivateRouteMiddleware(),
        new ValidateObjectIdMiddleware('offerId'),
        new OfferOwnerMiddleware(this.offerService),
      ],
    });
    this.addRoute({
      path: '/:offerId/comments',
      method: HttpMethod.Get,
      handler: this.getComments,
      middlewares: [
        new ValidateObjectIdMiddleware('offerId'),
        new DocumentExistsMiddleware(this.offerService, 'Offer', 'offerId'),
      ],
    });
  }

  public async index(req: Request, res: Response): Promise<void> {
    const limit = req.query.limit;
    const count = limit === undefined ? undefined : Number(limit);
    if (limit !== undefined && (typeof limit !== 'string' || !Number.isSafeInteger(count) || Number(count) < 1)) {
      throw new HttpError(StatusCodes.BAD_REQUEST, 'Limit must be a positive integer', 'OfferController.index');
    }
    const offers = await this.offerService.find(count, req.tokenPayload?.id);
    const responseData = fillDTO(OfferSummaryRdo, offers);
    this.sendOk(res, responseData);
  }

  public async premium(req: Request, res: Response): Promise<void> {
    if (typeof req.query.city !== 'string' || !Object.values(City).includes(req.query.city as City)) {
      throw new HttpError(StatusCodes.BAD_REQUEST, 'City must be one of the six supported cities', 'OfferController.premium');
    }
    const offers = await this.offerService.findPremiumByCity(req.query.city as City, req.tokenPayload?.id);
    const responseData = fillDTO(OfferSummaryRdo, offers);
    this.sendOk(res, responseData);
  }

  public async show({ params, tokenPayload }: Request<ParamOfferId>, res: Response): Promise<void> {
    const offer = await this.offerService.findById(params.offerId, tokenPayload?.id);
    if (!offer) {
      throw new HttpError(StatusCodes.NOT_FOUND, 'Offer not found', 'OfferController.show');
    }
    this.sendOk(res, fillDTO(OfferRdo, offer));
  }

  public async create({ body, tokenPayload }: CreateOfferRequest, res: Response): Promise<void> {
    const offer = await this.offerService.create({ ...body, author: tokenPayload.id });
    this.sendCreated(res, fillDTO(OfferRdo, offer));
  }

  public async update({ params, body, tokenPayload }: UpdateOfferRequest, res: Response): Promise<void> {
    const offer = await this.offerService.updateById(params.offerId, body);
    if (!offer) {
      throw new HttpError(StatusCodes.NOT_FOUND, 'Offer not found', 'OfferController.update');
    }
    const updatedOffer = await this.offerService.findById(params.offerId, tokenPayload.id);
    this.sendOk(res, fillDTO(OfferRdo, updatedOffer));
  }

  public async remove({ params }: Request<ParamOfferId>, res: Response): Promise<void> {
    const offer = await this.offerService.deleteById(params.offerId);
    if (!offer) {
      throw new HttpError(StatusCodes.NOT_FOUND, 'Offer not found', 'OfferController.remove');
    }
    this.sendNoContent(res);
  }

  public async getComments({ params }: Request<ParamOfferId>, res: Response): Promise<void> {
    const comments = await this.commentService.findByOfferId(params.offerId);
    this.sendOk(res, fillDTO(CommentRdo, comments));
  }
}
