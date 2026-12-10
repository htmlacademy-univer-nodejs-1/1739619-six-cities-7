import Joi from 'joi';
import { CreateUserDto } from './create-user.dto.js';

export class RegisterUserDto {
  public static schema = Joi.object({
    name: CreateUserDto.schema.extract('name'),
    email: CreateUserDto.schema.extract('email'),
    password: CreateUserDto.schema.extract('password'),
  }).required();

  public name: string;
  public email: string;
  public password: string;
}
