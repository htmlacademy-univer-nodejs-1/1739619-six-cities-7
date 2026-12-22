import Joi from 'joi';
import { UserType } from '../../../types/index.js';

export class CreateUserDto {
  public static schema = Joi.object({
    name: Joi.string().min(1).max(15).required(),
    email: Joi.string().email().required(),
    avatarPath: Joi.string().uri({ scheme: ['http', 'https'] }).pattern(/\.(jpg|png)$/i),
    password: Joi.string().min(6).max(12).required(),
    type: Joi.string().valid(...Object.values(UserType)).required(),
  }).required();

  public name: string;
  public email: string;
  public avatarPath?: string;
  public password: string;
  public type: UserType;
}
