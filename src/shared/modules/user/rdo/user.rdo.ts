import { Expose, Transform } from 'class-transformer';
import { UserType } from '../../../types/index.js';

export class UserRdo {
  @Expose()
  @Transform(({ obj: user }) => user._id.toString(), { toClassOnly: true })
  public id: string;

  @Expose()
  public name: string;

  @Expose()
  public email: string;

  @Expose()
  public avatarPath: string;

  @Expose()
  public type: UserType;
}
