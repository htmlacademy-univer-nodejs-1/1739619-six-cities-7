import Joi from 'joi';
import { RatingLimits } from '../../../constants/validation.constant.js';

export class AddOfferRatingDto {
  public static schema = Joi.object({
    rating: Joi.number().min(RatingLimits.Minimum).max(RatingLimits.Maximum).required(),
  }).required();

  public rating: number;
}
