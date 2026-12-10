import { NextFunction, Request, Response } from 'express';
import { ObjectSchema } from 'joi';
import { StatusCodes } from 'http-status-codes';
import { Middleware } from './middleware.interface.js';
import { HttpError } from '../errors/index.js';

export class ValidateDtoMiddleware implements Middleware {
  constructor(private schema: ObjectSchema) {}

  public execute(req: Request, _res: Response, next: NextFunction): void {
    const { error, value } = this.schema.validate(req.body);

    if (error) {
      throw new HttpError(StatusCodes.BAD_REQUEST, error.message, 'ValidateDtoMiddleware');
    }

    req.body = value;
    next();
  }
}
