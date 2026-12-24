import { Amenity, City, Coordinates, HousingType } from '../../../types/index.js';
import { CreateOfferRequestDto } from './create-offer-request.dto.js';
import { UpdateLimits } from '../../../constants/validation.constant.js';

export class UpdateOfferDto {
  public static schema = CreateOfferRequestDto.schema.fork([
    'title', 'description', 'city', 'previewImage', 'images', 'isPremium',
    'housingType', 'roomsCount', 'guestsCount', 'rentPrice', 'amenities', 'coordinates',
  ], (schema) => schema.optional()).min(UpdateLimits.MinimumFields);

  public title?: string;
  public description?: string;
  public city?: City;
  public previewImage?: string;
  public images?: string[];
  public isPremium?: boolean;
  public housingType?: HousingType;
  public roomsCount?: number;
  public guestsCount?: number;
  public rentPrice?: number;
  public amenities?: Amenity[];
  public coordinates?: Coordinates;
}
