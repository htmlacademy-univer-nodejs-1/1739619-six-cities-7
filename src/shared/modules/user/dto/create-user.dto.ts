import Joi from 'joi';
import { UserType } from '../../../types/index.js';
import { UserLimits } from '../../../constants/validation.constant.js';
import { IMAGE_EXTENSION_PATTERN } from '../../../constants/image.constant.js';

export class CreateUserDto {
  public static schema = Joi.object({
    name: Joi.string().min(UserLimits.Name.MinimumLength).max(UserLimits.Name.MaximumLength).required(),
    email: Joi.string().email().required(),
    avatarPath: Joi.string().uri({ scheme: ['http', 'https'] }).pattern(IMAGE_EXTENSION_PATTERN),
    password: Joi.string().min(UserLimits.Password.MinimumLength).max(UserLimits.Password.MaximumLength).required(),
    type: Joi.string().valid(...Object.values(UserType)).required(),
  }).required();

  public name: string;
  public email: string;
  public avatarPath?: string;
  public password: string;
  public type: UserType;
}
