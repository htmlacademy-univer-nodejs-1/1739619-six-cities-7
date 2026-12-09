import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { inject, injectable } from 'inversify';
import { Logger } from '../../libs/logger/index.js';
import { BaseController, HttpMethod } from '../../libs/rest/index.js';
import { Component } from '../../types/index.js';

@injectable()
export class FavoriteController extends BaseController {
  constructor(
    @inject(Component.Logger) logger: Logger,
  ) {
    super(logger);

    this.logger.info('Register routes for FavoriteController…');
    this.addRoute({ path: '/', method: HttpMethod.Get, handler: this.index });
    this.addRoute({ path: '/:offerId', method: HttpMethod.Put, handler: this.add });
    this.addRoute({ path: '/:offerId', method: HttpMethod.Delete, handler: this.remove });
  }

  public index(_req: Request, res: Response): void {
    this.send(res, StatusCodes.NOT_IMPLEMENTED, { message: 'Favorites require authorization' });
  }

  public add(_req: Request, res: Response): void {
    this.send(res, StatusCodes.NOT_IMPLEMENTED, { message: 'Favorites require authorization' });
  }

  public remove(_req: Request, res: Response): void {
    this.send(res, StatusCodes.NOT_IMPLEMENTED, { message: 'Favorites require authorization' });
  }
}
