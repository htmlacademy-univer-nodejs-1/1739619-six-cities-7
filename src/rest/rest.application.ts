import { inject, injectable } from 'inversify';
import express, { Express } from 'express';
import cors from 'cors';
import { StatusCodes } from 'http-status-codes';
import { resolve } from 'node:path';
import { Logger } from '../shared/libs/logger/index.js';
import { Config, RestSchema } from '../shared/libs/config/index.js';
import { DatabaseClient } from '../shared/libs/database-client/index.js';
import { getMongoURI } from '../shared/helpers/index.js';
import { Component } from '../shared/types/index.js';
import { Controller, ExceptionFilter, HttpError, ParseTokenMiddleware } from '../shared/libs/rest/index.js';
import { UserService } from '../shared/modules/user/index.js';

@injectable()
export class Application {
  private server: Express;

  constructor(
    @inject(Component.Logger) private readonly logger: Logger,
    @inject(Component.Config) private readonly config: Config<RestSchema>,
    @inject(Component.DatabaseClient) private readonly databaseClient: DatabaseClient,
    @inject(Component.UserService) private readonly userService: UserService,
    @inject(Component.UserController) private readonly userController: Controller,
    @inject(Component.OfferController) private readonly offerController: Controller,
    @inject(Component.CommentController) private readonly commentController: Controller,
    @inject(Component.FavoriteController) private readonly favoriteController: Controller,
    @inject(Component.ExceptionFilter) private readonly appExceptionFilter: ExceptionFilter,
    @inject(Component.AuthExceptionFilter) private readonly authExceptionFilter: ExceptionFilter,
  ) {
    this.server = express();
  }

  private async initDb() {
    const mongoUri = getMongoURI(
      this.config.get('DB_USER'),
      this.config.get('DB_PASSWORD'),
      this.config.get('DB_HOST'),
      this.config.get('DB_PORT'),
      this.config.get('DB_NAME'),
    );

    return this.databaseClient.connect(mongoUri);
  }

  private initServer(): void {
    const port = this.config.get('PORT');
    this.server.listen(port).once('listening', () => {
      this.logger.logInfo(`Server started on http://localhost:${port}`);
    });
  }

  private initMiddleware(): void {
    const parseTokenMiddleware = new ParseTokenMiddleware(this.config.get('JWT_SECRET'), this.userService);
    this.server.use(cors());
    this.server.use(express.json());
    this.server.use('/static', express.static(resolve('markup/img')));
    this.server.use('/uploads', express.static(resolve(this.config.get('UPLOAD_DIRECTORY'))));
    this.server.use(parseTokenMiddleware.execute.bind(parseTokenMiddleware));
  }

  private initControllers(): void {
    this.server.use('/users', this.userController.router);
    this.server.use('/offers', this.offerController.router);
    this.server.use('/comments', this.commentController.router);
    this.server.use('/favorites', this.favoriteController.router);
    this.server.use((_req, _res, next) => next(new HttpError(StatusCodes.NOT_FOUND, 'Resource not found', 'Application')));
  }

  private initExceptionFilters(): void {
    this.server.use(this.authExceptionFilter.handleError.bind(this.authExceptionFilter));
    this.server.use(this.appExceptionFilter.handleError.bind(this.appExceptionFilter));
  }

  public async init() {
    this.logger.logInfo('Application initialization');

    this.logger.logInfo('Init database…');
    await this.initDb();
    this.logger.logInfo('Init database completed');

    this.logger.logInfo('Init app-level middleware');
    this.initMiddleware();
    this.logger.logInfo('App-level middleware initialization completed');

    this.logger.logInfo('Init controllers');
    this.initControllers();
    this.logger.logInfo('Controller initialization completed');

    this.logger.logInfo('Init exception filters');
    this.initExceptionFilters();
    this.logger.logInfo('Exception filters initialization completed');

    this.logger.logInfo('Init server…');
    this.initServer();
  }
}
