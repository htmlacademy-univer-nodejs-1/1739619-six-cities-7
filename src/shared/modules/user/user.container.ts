import { Container } from 'inversify';
import { ReturnModelType } from '@typegoose/typegoose';
import { UserService, DefaultUserService, UserEntity, UserModel } from './index.js';
import { Component } from '../../types/index.js';
import { Controller } from '../../libs/rest/index.js';
import { UserController } from './user.controller.js';

export function createUserContainer() {
  const container = new Container();

  container.bind<UserService>(Component.UserService).to(DefaultUserService).inSingletonScope();
  container.bind<Controller>(Component.UserController).to(UserController).inSingletonScope();
  container.bind<ReturnModelType<typeof UserEntity>>(Component.UserModel).toConstantValue(UserModel);

  return container;
}
