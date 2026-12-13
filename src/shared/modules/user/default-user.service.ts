import { inject, injectable } from 'inversify';
import { DocumentType, ReturnModelType } from '@typegoose/typegoose';
import { UserService } from './user-service.interface.js';
import { UserEntity } from './user.entity.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { LoginUserDto } from './dto/login-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { createSHA256 } from '../../helpers/index.js';
import { Logger } from '../../libs/logger/index.js';
import { Component } from '../../types/index.js';

@injectable()
export class DefaultUserService implements UserService {
  constructor(
    @inject(Component.Logger) private readonly logger: Logger,
    @inject(Component.UserModel) private readonly userModel: ReturnModelType<typeof UserEntity>,
  ) {}

  public async create(dto: CreateUserDto, salt: string): Promise<DocumentType<UserEntity>> {
    const user = new this.userModel({
      name: dto.name,
      email: dto.email,
      avatarPath: dto.avatarPath,
      type: dto.type,
    });
    user.setPassword(dto.password, salt);

    const result = await user.save() as unknown as DocumentType<UserEntity>;
    this.logger.info(`New user created: ${dto.email}`);
    return result;
  }

  public async findByEmail(email: string): Promise<DocumentType<UserEntity> | null> {
    return this.userModel.findOne({ email }).select('+password').exec();
  }

  public async findById(id: string): Promise<DocumentType<UserEntity> | null> {
    return this.userModel.findById<DocumentType<UserEntity>>(id).exec();
  }

  public async verifyCredentials(dto: LoginUserDto, salt: string): Promise<DocumentType<UserEntity> | null> {
    const user = await this.userModel.findOne({ email: dto.email }).select('+password').exec();
    if (!user || user.getPassword() !== createSHA256(dto.password, salt)) {
      return null;
    }
    return this.findById(user.id);
  }

  public async findOrCreate(dto: CreateUserDto, salt: string): Promise<DocumentType<UserEntity>> {
    const existedUser = await this.findByEmail(dto.email);

    if (existedUser) {
      return existedUser;
    }

    return this.create(dto, salt);
  }

  public async updateById(id: string, dto: UpdateUserDto): Promise<DocumentType<UserEntity> | null> {
    return this.userModel.findByIdAndUpdate<DocumentType<UserEntity>>(id, {
      $set: { name: dto.name, avatarPath: dto.avatarPath, type: dto.type },
    }, { returnDocument: 'after' }).exec();
  }
}
