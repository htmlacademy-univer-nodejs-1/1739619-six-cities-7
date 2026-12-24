import Joi from 'joi';
import { CommentLimits, ObjectIdSettings, RatingLimits } from '../../../constants/validation.constant.js';

export class CreateCommentDto {
  public static schema = Joi.object({
    text: Joi.string().min(CommentLimits.MinimumLength).max(CommentLimits.MaximumLength).required(),
    rating: Joi.number().min(RatingLimits.Minimum).max(RatingLimits.Maximum).required(),
    offerId: Joi.string().hex().length(ObjectIdSettings.Length).required(),
  }).required();

  public text: string;
  public rating: number;
  public userId: string;
  public offerId: string;
}
