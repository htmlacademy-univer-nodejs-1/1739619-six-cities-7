import { NextFunction, Request, Response } from 'express';
import { jwtVerify } from 'jose';
import { StatusCodes } from 'http-status-codes';
import { createSecretKey } from 'node:crypto';
import { Middleware } from './middleware.interface.js';
import { HttpError } from '../errors/index.js';
import { TokenPayload } from '../../../modules/auth/index.js';
import { JwtSettings } from '../../../modules/auth/auth.constant.js';
import { UserService } from '../../../modules/user/index.js';
import { ObjectIdSettings } from '../../../constants/validation.constant.js';

function isTokenPayload(payload: unknown): payload is TokenPayload {
  return (
    (typeof payload === 'object' && payload !== null) &&
    ('email' in payload && typeof payload.email === 'string') &&
    ('name' in payload && typeof payload.name === 'string') &&
    ('id' in payload && typeof payload.id === 'string' && ObjectIdSettings.Pattern.test(payload.id))
  );
}

export class ParseTokenMiddleware implements Middleware {
  constructor(
    private readonly jwtSecret: string,
    private readonly userService: UserService,
  ) {}

  public async execute(req: Request, _res: Response, next: NextFunction): Promise<void> {
    const authorizationHeader = req.headers.authorization;
    if (!authorizationHeader) {
      return next();
    }

    const [scheme, token, extra] = authorizationHeader.split(' ');

    try {
      if (scheme !== 'Bearer' || !token || extra !== undefined) {
        return next(new HttpError(StatusCodes.UNAUTHORIZED, 'Invalid token', 'ParseTokenMiddleware'));
      }

      const { payload } = await jwtVerify(token, createSecretKey(this.jwtSecret, 'utf-8'), {
        algorithms: [JwtSettings.Algorithm],
      });

      if (!isTokenPayload(payload)) {
        return next(new HttpError(StatusCodes.UNAUTHORIZED, 'Invalid token', 'ParseTokenMiddleware'));
      }

      if (!await this.userService.findById(payload.id)) {
        return next(new HttpError(StatusCodes.UNAUTHORIZED, 'User no longer exists', 'ParseTokenMiddleware'));
      }
      req.tokenPayload = { ...payload };
      return next();
    } catch {
      return next(new HttpError(StatusCodes.UNAUTHORIZED, 'Invalid token', 'ParseTokenMiddleware'));
    }
  }
}
