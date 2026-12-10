import Joi from 'joi';

export class CreateCommentDto {
  public static schema = Joi.object({
    text: Joi.string().min(5).max(1024).required(),
    rating: Joi.number().min(1).max(5).required(),
    userId: Joi.string().hex().length(24).required(),
    offerId: Joi.string().hex().length(24).required(),
  }).required();

  public text: string;
  public rating: number;
  public userId: string;
  public offerId: string;
}
