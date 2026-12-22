import { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { HttpError } from '../errors/index.js';
import { Middleware } from './middleware.interface.js';

export class AnonymousRouteMiddleware implements Middleware {
  public execute({ tokenPayload }: Request, _res: Response, next: NextFunction): void {
    if (tokenPayload) {
      throw new HttpError(
        StatusCodes.FORBIDDEN,
        'Available only to anonymous clients',
        'AnonymousRouteMiddleware',
      );
    }
    next();
  }
}
