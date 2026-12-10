import Joi from 'joi';

export class AddOfferRatingDto {
  public static schema = Joi.object({
    rating: Joi.number().min(1).max(5).required(),
  }).required();

  public rating: number;
}
