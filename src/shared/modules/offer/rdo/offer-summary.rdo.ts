import { Expose, Transform } from 'class-transformer';
import { City, HousingType } from '../../../types/index.js';

export class OfferSummaryRdo {
  @Expose()
  @Transform(({ obj: offer }) => offer._id.toString(), { toClassOnly: true })
  public id: string;

  @Expose()
  public rentPrice: number;

  @Expose()
  public title: string;

  @Expose()
  public housingType: HousingType;

  @Expose()
  public isFavorite: boolean;

  @Expose()
  public publicationDate: Date;

  @Expose()
  public city: City;

  @Expose()
  public previewImage: string;

  @Expose()
  public isPremium: boolean;

  @Expose()
  public rating: number;

  @Expose()
  public commentsCount: number;
}
