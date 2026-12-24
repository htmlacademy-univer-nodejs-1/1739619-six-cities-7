import { NextFunction, Request, Response } from 'express';
import multer, { diskStorage } from 'multer';
import { extname } from 'node:path';
import { open, unlink } from 'node:fs/promises';
import { StatusCodes } from 'http-status-codes';
import { nanoid } from 'nanoid';
import { Middleware } from './middleware.interface.js';
import { HttpError } from '../errors/index.js';
import { ImageFormat } from '../../../constants/image.constant.js';

export class UploadFileMiddleware implements Middleware {
  constructor(
    private uploadDirectory: string,
    private fieldName: string,
  ) {}

  public execute(req: Request, res: Response, next: NextFunction): void {
    const storage = diskStorage({
      destination: this.uploadDirectory,
      filename: (_req, file, callback) => {
        const fileExtension = file.mimetype === ImageFormat.Png.MimeType ? ImageFormat.Png.Extension : ImageFormat.Jpeg.Extension;
        const filename = nanoid();
        callback(null, `${filename}${fileExtension}`);
      },
    });

    const uploadSingleFileMiddleware = multer({
      storage,
      fileFilter: (_request, file, callback) => {
        const suffix = extname(file.originalname).toLowerCase();
        if ((suffix === ImageFormat.Jpeg.Extension && file.mimetype === ImageFormat.Jpeg.MimeType) ||
          (suffix === ImageFormat.Png.Extension && file.mimetype === ImageFormat.Png.MimeType)) {
          callback(null, true);
          return;
        }
        callback(new HttpError(StatusCodes.UNSUPPORTED_MEDIA_TYPE, 'Only JPG and PNG images are allowed', 'UploadFileMiddleware'));
      },
    }).single(this.fieldName);
    uploadSingleFileMiddleware(req, res, async (error) => {
      if (error || !req.file) {
        next(error);
        return;
      }
      try {
        await UploadFileMiddleware.validateImage(req.file);
      } catch (validationError) {
        next(validationError);
        return;
      }
      next();
    });
  }

  private static async validateImage(file: Express.Multer.File): Promise<void> {
    const handle = await open(file.path, 'r');
    const signature = Buffer.alloc(Math.max(ImageFormat.Png.Signature.length, ImageFormat.Jpeg.Signature.length));
    try {
      await handle.read(signature, 0, signature.length, 0);
    } finally {
      await handle.close();
    }
    const isPng = signature.equals(Buffer.from(ImageFormat.Png.Signature));
    const isJpg = signature.subarray(0, ImageFormat.Jpeg.Signature.length).equals(Buffer.from(ImageFormat.Jpeg.Signature));
    if ((file.mimetype === ImageFormat.Png.MimeType && isPng) || (file.mimetype === ImageFormat.Jpeg.MimeType && isJpg)) {
      return;
    }
    await unlink(file.path);
    throw new HttpError(StatusCodes.UNSUPPORTED_MEDIA_TYPE, 'Invalid image content', 'UploadFileMiddleware');
  }
}
