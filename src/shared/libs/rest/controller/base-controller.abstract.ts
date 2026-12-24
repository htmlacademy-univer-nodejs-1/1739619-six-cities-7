import { Response, Router } from 'express';
import { StatusCodes } from 'http-status-codes';
import { injectable } from 'inversify';
import asyncHandler from 'express-async-handler';
import { Logger } from '../../logger/index.js';
import { Controller } from './controller.interface.js';
import { Route } from '../types/route.interface.js';

const DEFAULT_CONTENT_TYPE = 'application/json';

@injectable()
export abstract class BaseController implements Controller {
  private readonly routerInstance: Router;

  constructor(
    protected readonly logger: Logger
  ) {
    this.routerInstance = Router();
  }

  public get router(): Router {
    return this.routerInstance;
  }

  public addRoute(route: Route): void {
    const wrapperAsyncHandler = asyncHandler(route.handler.bind(this));
    const middlewares = (route.middlewares ?? []).map((middleware) =>
      asyncHandler(middleware.execute.bind(middleware))
    );
    this.routerInstance[route.method](route.path, ...middlewares, wrapperAsyncHandler);
    this.logger.logInfo(`Route registered: ${route.method.toUpperCase()} ${route.path}`);
  }

  public send<T>(res: Response, statusCode: number, data: T): void {
    res
      .type(DEFAULT_CONTENT_TYPE)
      .status(statusCode)
      .json(data);
  }

  public sendOk<T>(res: Response, data: T): void {
    this.send(res, StatusCodes.OK, data);
  }

  public sendCreated<T>(res: Response, data: T): void {
    this.send(res, StatusCodes.CREATED, data);
  }

  public sendNoContent(res: Response): void {
    res.status(StatusCodes.NO_CONTENT).end();
  }
}
