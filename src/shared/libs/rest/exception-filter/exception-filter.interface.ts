import { NextFunction, Request, Response } from 'express';

export interface ExceptionFilter {
  handleError(error: Error, req: Request, res: Response, next: NextFunction): void;
}
