import { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { HttpError, Middleware } from '../../../libs/rest/index.js';
import { OfferService } from '../offer-service.interface.js';
import { ParamOfferId } from '../param-offerid.type.js';

export class OfferOwnerMiddleware implements Middleware {
  constructor(private readonly offerService: OfferService) {}

  public async execute({ params, tokenPayload }: Request<ParamOfferId>, _res: Response, next: NextFunction): Promise<void> {
    const offer = await this.offerService.findById(params.offerId);

    if (!offer) {
      throw new HttpError(
        StatusCodes.NOT_FOUND,
        'Offer not found',
        'OfferOwnerMiddleware',
      );
    }

    if (offer.author._id.toString() !== tokenPayload.id) {
      throw new HttpError(
        StatusCodes.FORBIDDEN,
        'Only the author can change this offer',
        'OfferOwnerMiddleware',
      );
    }

    next();
  }
}
