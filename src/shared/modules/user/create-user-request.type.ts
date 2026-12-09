import { Request } from 'express';
import { RequestBody, RequestParams } from '../../libs/rest/index.js';
import { RegisterUserDto } from './dto/register-user.dto.js';

export type CreateUserRequest = Request<RequestParams, RequestBody, RegisterUserDto>;
