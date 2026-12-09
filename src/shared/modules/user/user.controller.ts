import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { inject, injectable } from 'inversify';
import { Config, RestSchema } from '../../libs/config/index.js';
import { Logger } from '../../libs/logger/index.js';
import { BaseController, HttpMethod } from '../../libs/rest/index.js';
import { Component, UserType } from '../../types/index.js';
import { fillDTO } from '../../helpers/index.js';
import { UserService } from './user-service.interface.js';
import { CreateUserRequest } from './create-user-request.type.js';
import { LoginUserRequest } from './login-user-request.type.js';
import { UserRdo } from './rdo/user.rdo.js';

@injectable()
export class UserController extends BaseController {
  constructor(
    @inject(Component.Logger) logger: Logger,
    @inject(Component.UserService) private readonly userService: UserService,
    @inject(Component.Config) private readonly config: Config<RestSchema>,
  ) {
    super(logger);

    this.logger.info('Register routes for UserController…');
    this.addRoute({ path: '/register', method: HttpMethod.Post, handler: this.create });
    this.addRoute({ path: '/login', method: HttpMethod.Post, handler: this.login });
    this.addRoute({ path: '/login', method: HttpMethod.Get, handler: this.checkLogin });
    this.addRoute({ path: '/login', method: HttpMethod.Delete, handler: this.logout });
    this.addRoute({ path: '/avatar', method: HttpMethod.Post, handler: this.uploadAvatar });
  }

  public async create({ body }: CreateUserRequest, res: Response): Promise<void> {
    const existsUser = await this.userService.findByEmail(body.email);
    if (existsUser) {
      this.send(res, StatusCodes.CONFLICT, { message: 'User with this email already exists' });
      return;
    }

    const user = await this.userService.create({
      name: body.name,
      email: body.email,
      password: body.password,
      type: UserType.Regular,
      avatarPath: `http://localhost:${this.config.get('PORT')}/static/avatar-angelina.jpg`,
    }, this.config.get('SALT'));
    this.created(res, fillDTO(UserRdo, user));
  }

  public login(_req: LoginUserRequest, res: Response): void {
    this.send(res, StatusCodes.NOT_IMPLEMENTED, { message: 'Authorization is not implemented yet' });
  }

  public checkLogin(_req: Request, res: Response): void {
    this.send(res, StatusCodes.NOT_IMPLEMENTED, { message: 'Authorization is not implemented yet' });
  }

  public logout(_req: Request, res: Response): void {
    this.send(res, StatusCodes.NOT_IMPLEMENTED, { message: 'Authorization is not implemented yet' });
  }

  public uploadAvatar(_req: Request, res: Response): void {
    this.send(res, StatusCodes.NOT_IMPLEMENTED, { message: 'Avatar upload is not implemented yet' });
  }
}
