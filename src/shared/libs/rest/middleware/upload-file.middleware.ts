import { NextFunction, Request, Response } from 'express';
import multer, { diskStorage } from 'multer';
import { extname } from 'node:path';
import { open, unlink } from 'node:fs/promises';
import { StatusCodes } from 'http-status-codes';
import { nanoid } from 'nanoid';
import { Middleware } from './middleware.interface.js';
import { HttpError } from '../errors/index.js';

export class UploadFileMiddleware implements Middleware {
  constructor(
    private uploadDirectory: string,
    private fieldName: string,
  ) {}

  public execute(req: Request, res: Response, next: NextFunction): void {
    const storage = diskStorage({
      destination: this.uploadDirectory,
      filename: (_req, file, callback) => {
        const fileExtension = file.mimetype === 'image/png' ? 'png' : 'jpg';
        const filename = nanoid();
        callback(null, `${filename}.${fileExtension}`);
      },
    });

    const uploadSingleFileMiddleware = multer({
      storage,
      fileFilter: (_request, file, callback) => {
        const suffix = extname(file.originalname).toLowerCase();
        if ((suffix === '.jpg' && file.mimetype === 'image/jpeg') || (suffix === '.png' && file.mimetype === 'image/png')) {
          callback(null, true);
          return;
        }
        callback(new HttpError(StatusCodes.UNSUPPORTED_MEDIA_TYPE, 'Only JPG and PNG images are allowed', 'UploadFileMiddleware'));
      },
    }).single(this.fieldName);
    uploadSingleFileMiddleware(req, res, (error) => {
      if (error || !req.file) {
        next(error);
        return;
      }
      this.validateImage(req.file).then(() => next(), next);
    });
  }

  private async validateImage(file: Express.Multer.File): Promise<void> {
    const handle = await open(file.path, 'r');
    const signature = Buffer.alloc(8);
    try {
      await handle.read(signature, 0, signature.length, 0);
    } finally {
      await handle.close();
    }
    const isPng = signature.equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
    const isJpg = signature[0] === 255 && signature[1] === 216 && signature[2] === 255;
    if ((file.mimetype === 'image/png' && isPng) || (file.mimetype === 'image/jpeg' && isJpg)) {
      return;
    }
    await unlink(file.path);
    throw new HttpError(StatusCodes.UNSUPPORTED_MEDIA_TYPE, 'Invalid image content', 'UploadFileMiddleware');
  }
}
