import { DocumentType, ReturnModelType } from '@typegoose/typegoose';
import { inject, injectable } from 'inversify';
import { StatusCodes } from 'http-status-codes';
import { HttpError } from '../../libs/rest/index.js';
import { Component, SortType } from '../../types/index.js';
import { OfferService } from '../offer/index.js';
import { UserService } from '../user/index.js';
import { CommentEntity } from './comment.entity.js';
import { CommentService } from './comment-service.interface.js';
import { CreateCommentDto } from './dto/create-comment.dto.js';

import { CommentLimits } from './comment.constant.js';

@injectable()
export class DefaultCommentService implements CommentService {
  constructor(
    @inject(Component.CommentModel) private readonly commentModel: ReturnModelType<typeof CommentEntity>,
    @inject(Component.OfferService) private readonly offerService: OfferService,
    @inject(Component.UserService) private readonly userService: UserService,
  ) {}

  public async create(dto: CreateCommentDto): Promise<DocumentType<CommentEntity>> {
    const user = await this.userService.findById(dto.userId);
    if (!user) {
      throw new HttpError(StatusCodes.NOT_FOUND, 'Comment author not found', 'DefaultCommentService.create');
    }

    const comment = await this.commentModel.create({
      text: dto.text,
      rating: dto.rating,
      userId: dto.userId,
      offerId: dto.offerId,
    }) as unknown as DocumentType<CommentEntity>;

    let isOfferUpdated = false;
    try {
      isOfferUpdated = Boolean(await this.offerService.addRating(dto.offerId, { rating: dto.rating }));
    } finally {
      if (!isOfferUpdated) {
        await this.commentModel.deleteOne({ _id: comment.id });
      }
    }

    if (!isOfferUpdated) {
      throw new HttpError(StatusCodes.NOT_FOUND, 'Offer not found', 'DefaultCommentService.create');
    }

    comment.set('userId', user);
    return comment;
  }

  public async findByOfferId(offerId: string): Promise<DocumentType<CommentEntity>[]> {
    return this.commentModel.find<DocumentType<CommentEntity>>({ offerId })
      .sort({ publicationDate: SortType.Down, _id: SortType.Down })
      .limit(CommentLimits.MaximumCount)
      .populate('userId')
      .exec();
  }

  public async deleteByOfferId(offerId: string): Promise<number> {
    const result = await this.commentModel.deleteMany({ offerId }).exec();
    return result.deletedCount;
  }
}
