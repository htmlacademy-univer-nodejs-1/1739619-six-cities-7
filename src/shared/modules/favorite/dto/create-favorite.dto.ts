import Joi from 'joi';
import { ObjectIdSettings } from '../../../constants/validation.constant.js';

export class CreateFavoriteDto {
  public static schema = Joi.object({
    user: Joi.string().hex().length(ObjectIdSettings.Length).required(),
    offer: Joi.string().hex().length(ObjectIdSettings.Length).required(),
  }).required();

  public user: string;
  public offer: string;
}
