import Joi from 'joi';

export class CreateFavoriteDto {
  public static schema = Joi.object({
    user: Joi.string().hex().length(24).required(),
    offer: Joi.string().hex().length(24).required(),
  }).required();

  public user: string;
  public offer: string;
}
