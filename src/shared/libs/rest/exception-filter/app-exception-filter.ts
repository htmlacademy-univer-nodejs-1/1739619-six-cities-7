import { inject, injectable } from 'inversify';
import { StatusCodes } from 'http-status-codes';
import { NextFunction, Request, Response } from 'express';
import { Component } from '../../../types/index.js';
import { Logger } from '../../logger/index.js';
import { HttpError } from '../errors/index.js';
import { ExceptionFilter } from './exception-filter.interface.js';
import { MulterError } from 'multer';

@injectable()
export class AppExceptionFilter implements ExceptionFilter {
  constructor(
    @inject(Component.Logger) private readonly logger: Logger,
  ) {}

  private handleHttpError(error: HttpError, res: Response): void {
    this.logger.logError(`[${error.detail ?? 'HTTP'}] ${error.httpStatusCode}: ${error.message}`, error);
    res.status(error.httpStatusCode).json({ message: error.message });
  }

  private handleOtherError(error: Error & { status?: number }, res: Response): void {
    const statusCode = error.status ?? StatusCodes.INTERNAL_SERVER_ERROR;
    this.logger.logError(error.message, error);
    res.status(statusCode).json({
      message: statusCode < StatusCodes.INTERNAL_SERVER_ERROR ? error.message : 'Internal server error',
    });
  }

  public handleError(error: Error, _req: Request, res: Response, next: NextFunction): void {
    if (res.headersSent) {
      this.logger.logError(error.message, error);
      next(error);
      return;
    }

    if (error instanceof HttpError) {
      this.handleHttpError(error, res);
      return;
    }

    if ('code' in error && error.code === 11000) {
      res.status(StatusCodes.CONFLICT).json({ message: 'User with this email already exists' });
      return;
    }

    if (error instanceof MulterError) {
      res.status(StatusCodes.BAD_REQUEST).json({ message: error.message });
      return;
    }

    this.handleOtherError(error, res);
  }
}
