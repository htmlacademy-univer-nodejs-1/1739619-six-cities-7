import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { inject, injectable } from 'inversify';
import { Config, RestSchema } from '../../libs/config/index.js';
import { Logger } from '../../libs/logger/index.js';
import {
  BaseController,
  AnonymousRouteMiddleware,
  HttpError,
  HttpMethod,
  PrivateRouteMiddleware,
  UploadFileMiddleware,
  ValidateDtoMiddleware,
} from '../../libs/rest/index.js';
import { Component } from '../../types/index.js';
import { fillDTO } from '../../helpers/index.js';
import { UserService } from './user-service.interface.js';
import { CreateUserRequest } from './create-user-request.type.js';
import { LoginUserRequest } from './login-user-request.type.js';
import { UserRdo } from './rdo/user.rdo.js';
import { RegisterUserDto } from './dto/register-user.dto.js';
import { LoginUserDto } from './dto/login-user.dto.js';
import { AuthService } from '../auth/index.js';
import { LoggedUserRdo } from './rdo/logged-user.rdo.js';

@injectable()
export class UserController extends BaseController {
  constructor(
    @inject(Component.Logger) logger: Logger,
    @inject(Component.UserService) private readonly userService: UserService,
    @inject(Component.Config) private readonly config: Config<RestSchema>,
    @inject(Component.AuthService) private readonly authService: AuthService,
  ) {
    super(logger);

    this.logger.logInfo('Register routes for UserController…');
    this.addRoute({
      path: '/register',
      method: HttpMethod.Post,
      handler: this.create,
      middlewares: [
        new AnonymousRouteMiddleware(),
        new ValidateDtoMiddleware(RegisterUserDto.schema),
      ],
    });
    this.addRoute({
      path: '/login',
      method: HttpMethod.Post,
      handler: this.login,
      middlewares: [new ValidateDtoMiddleware(LoginUserDto.schema)],
    });
    this.addRoute({
      path: '/login',
      method: HttpMethod.Get,
      handler: this.checkLogin,
      middlewares: [new PrivateRouteMiddleware()],
    });
    this.addRoute({
      path: '/avatar',
      method: HttpMethod.Post,
      handler: this.uploadAvatar,
      middlewares: [
        new PrivateRouteMiddleware(),
        new UploadFileMiddleware(this.config.get('UPLOAD_DIRECTORY'), 'avatar'),
      ],
    });
  }

  public async create({ body }: CreateUserRequest, res: Response): Promise<void> {
    const existsUser = await this.userService.findByEmail(body.email);
    if (existsUser) {
      throw new HttpError(StatusCodes.CONFLICT, 'User with this email already exists', 'UserController.create');
    }

    const user = await this.userService.create({
      ...body,
      avatarPath: body.avatarPath ?? `${this.config.get('PUBLIC_URL')}/static/avatar-angelina.jpg`,
    }, this.config.get('SALT'));
    this.sendCreated(res, fillDTO(UserRdo, user));
  }

  public async login({ body }: LoginUserRequest, res: Response): Promise<void> {
    const user = await this.authService.verify(body);
    const token = await this.authService.authenticate(user);
    const responseData = fillDTO(LoggedUserRdo, {
      email: user.email,
      token,
    });
    this.sendOk(res, responseData);
  }

  public async checkLogin({ tokenPayload }: Request, res: Response): Promise<void> {
    const user = await this.userService.findById(tokenPayload.id);
    if (!user) {
      throw new HttpError(StatusCodes.UNAUTHORIZED, 'User no longer exists', 'UserController.checkLogin');
    }
    this.sendOk(res, fillDTO(UserRdo, user));
  }

  public async uploadAvatar({ file, tokenPayload }: Request, res: Response): Promise<void> {
    if (!file) {
      throw new HttpError(StatusCodes.BAD_REQUEST, 'Avatar file is required', 'UserController.uploadAvatar');
    }
    const user = await this.userService.updateById(tokenPayload.id, {
      avatarPath: `${this.config.get('PUBLIC_URL')}/uploads/${file.filename}`,
    });
    if (!user) {
      throw new HttpError(StatusCodes.UNAUTHORIZED, 'User no longer exists', 'UserController.uploadAvatar');
    }
    this.sendOk(res, fillDTO(UserRdo, user));
  }
}
