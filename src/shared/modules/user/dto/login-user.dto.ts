import Joi from 'joi';
import { CreateUserDto } from './create-user.dto.js';

export class LoginUserDto {
  public static schema = Joi.object({
    email: CreateUserDto.schema.extract('email'),
    password: CreateUserDto.schema.extract('password'),
  }).required();

  public email: string;
  public password: string;
}
