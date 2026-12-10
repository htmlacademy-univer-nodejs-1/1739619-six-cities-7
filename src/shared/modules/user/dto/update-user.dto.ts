import Joi from 'joi';
import { UserType } from '../../../types/index.js';
import { CreateUserDto } from './create-user.dto.js';

export class UpdateUserDto {
  public static schema = Joi.object({
    name: CreateUserDto.schema.extract('name').optional(),
    avatarPath: CreateUserDto.schema.extract('avatarPath'),
    type: CreateUserDto.schema.extract('type').optional(),
  }).min(1).required();

  public name?: string;
  public avatarPath?: string;
  public type?: UserType;
}
