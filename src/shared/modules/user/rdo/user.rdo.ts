import { Expose, Transform } from 'class-transformer';
import { UserType } from '../../../types/index.js';
import { getImageUrl } from '../../../helpers/common.js';

export class UserRdo {
  @Expose()
  @Transform(({ obj: user }) => user._id.toString(), { toClassOnly: true })
  public id: string;

  @Expose()
  public name: string;

  @Expose()
  public email: string;

  @Expose()
  @Transform(({ value }) => getImageUrl(value), { toClassOnly: true })
  public avatarPath: string;

  @Expose()
  public type: UserType;
}
