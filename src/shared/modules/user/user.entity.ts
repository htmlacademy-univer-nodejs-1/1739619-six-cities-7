import { defaultClasses, getModelForClass, modelOptions, prop } from '@typegoose/typegoose';
import { Types } from 'mongoose';
import { User, UserType } from '../../types/index.js';
import { createSHA256 } from '../../helpers/index.js';
import { UserLimits } from '../../constants/validation.constant.js';
import { IMAGE_EXTENSION_PATTERN } from '../../constants/image.constant.js';

@modelOptions({
  schemaOptions: {
    collection: 'users',
    timestamps: true,
    toJSON: {
      transform: (_document, result) => {
        delete result.password;
        return result;
      },
    },
    toObject: {
      transform: (_document, result) => {
        delete result.password;
        return result;
      },
    },
  }
})

export class UserEntity extends defaultClasses.TimeStamps implements User, defaultClasses.Base {
  public _id: Types.ObjectId;
  public id: string;

  @prop({ required: true, default: '', minlength: UserLimits.Name.MinimumLength, maxlength: UserLimits.Name.MaximumLength })
  public name: string;

  @prop({ required: true, unique: true })
  public email: string;

  @prop({ required: false, default: '/static/avatar-angelina.jpg', match: IMAGE_EXTENSION_PATTERN })
  public avatarPath?: string;

  @prop({ required: true, type: String, enum: UserType })
  public type: UserType;

  @prop({ required: true, select: false })
  public password: string;

  @prop({ type: () => [Types.ObjectId], ref: 'OfferEntity', default: [], select: false })
  public favoriteOffers: Types.ObjectId[];

  constructor(userData: User) {
    super();

    this.name = userData.name;
    this.email = userData.email;
    this.avatarPath = userData.avatarPath;
    this.type = userData.type;
  }

  public setPassword(password: string, salt: string) {
    this.password = createSHA256(password, salt);
  }

  public getPassword() {
    return this.password;
  }

  public verifyPassword(password: string, salt: string): boolean {
    const hashPassword = createSHA256(password, salt);
    return hashPassword === this.password;
  }
}

export const UserModel = getModelForClass(UserEntity);
