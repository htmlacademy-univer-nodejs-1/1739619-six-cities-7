import { DocumentType, ReturnModelType } from '@typegoose/typegoose';
import { inject, injectable } from 'inversify';
import { StatusCodes } from 'http-status-codes';
import { HttpError } from '../../libs/rest/index.js';
import { Component } from '../../types/index.js';
import { OfferEntity } from '../offer/index.js';
import { OfferService } from '../offer/index.js';
import { UserEntity } from '../user/index.js';
import { CreateFavoriteDto } from './dto/create-favorite.dto.js';
import { FavoriteService } from './favorite-service.interface.js';

@injectable()
export class DefaultFavoriteService implements FavoriteService {
  constructor(
    @inject(Component.UserModel) private readonly userModel: ReturnModelType<typeof UserEntity>,
    @inject(Component.OfferService) private readonly offerService: OfferService,
  ) {}

  public async add(dto: CreateFavoriteDto): Promise<DocumentType<OfferEntity>> {
    const result = await this.userModel.updateOne(
      { _id: dto.user },
      { $addToSet: { favoriteOffers: dto.offer } },
    ).exec();
    if (result.matchedCount === 0) {
      throw new HttpError(StatusCodes.NOT_FOUND, 'User not found', 'DefaultFavoriteService.add');
    }
    const offer = await this.offerService.findById(dto.offer);
    if (!offer) {
      await this.userModel.updateOne({ _id: dto.user }, { $pull: { favoriteOffers: dto.offer } }).exec();
      throw new HttpError(StatusCodes.NOT_FOUND, 'Offer not found', 'DefaultFavoriteService.add');
    }
    offer.$locals.isFavorite = true;
    return offer;
  }

  public async remove(userId: string, offerId: string): Promise<DocumentType<OfferEntity> | null> {
    const result = await this.userModel.updateOne({ _id: userId }, { $pull: { favoriteOffers: offerId } }).exec();
    if (result.matchedCount === 0) {
      throw new HttpError(StatusCodes.NOT_FOUND, 'User not found', 'DefaultFavoriteService.remove');
    }
    return this.offerService.findById(offerId);
  }

  public async findByUserId(userId: string): Promise<DocumentType<OfferEntity>[]> {
    return this.offerService.findFavorites(userId);
  }
}
