import { Expose, Transform, Type } from 'class-transformer';
import { Amenity } from '../../../types/index.js';
import { UserRdo } from '../../user/index.js';
import { OfferSummaryRdo } from './offer-summary.rdo.js';
import { getImageUrl } from '../../../helpers/common.js';

class CoordinatesRdo {
  @Expose()
  public latitude: number;

  @Expose()
  public longitude: number;
}

export class OfferRdo extends OfferSummaryRdo {
  @Expose()
  public description: string;

  @Expose()
  @Transform(({ value }: { value: string[] }) => value.map(getImageUrl), { toClassOnly: true })
  public images: string[];

  @Expose()
  public roomsCount: number;

  @Expose()
  public guestsCount: number;

  @Expose()
  public amenities: Amenity[];

  @Expose()
  @Type(() => CoordinatesRdo)
  public coordinates: CoordinatesRdo;

  @Expose()
  @Type(() => UserRdo)
  public author: UserRdo;
}
