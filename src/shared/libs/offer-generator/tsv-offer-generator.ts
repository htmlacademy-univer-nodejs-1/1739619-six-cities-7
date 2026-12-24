import dayjs from 'dayjs';
import {OfferGenerator} from './offer-generator.interface.js';
import {MockServerData, City, CITY_COORDINATES, HousingType, Amenity, UserType} from '../../types/index.js';
import {generateRandomValue, getRandomItems, getRandomItem} from '../../helpers/index.js';
import { OfferLimits, RatingLimits } from '../../constants/validation.constant.js';

const OfferGenerationSettings = {
  Price: { Minimum: 500, Maximum: 2000 },
  PublicationAge: { MinimumDays: 1, MaximumDays: 7 },
  Rating: RatingLimits,
  Rooms: OfferLimits.Rooms,
  Guests: OfferLimits.Guests,
  Comments: { Minimum: 0, Maximum: 20 },
} as const;

const BOOLEAN_VALUES = [true, false];

export class TsvOfferGenerator implements OfferGenerator {
  constructor(private readonly mockData: MockServerData) {}

  private getImages(): string[] {
    if (this.mockData.offerImages.length === 0) {
      throw new Error('At least one offer image is required');
    }
    return Array.from({ length: OfferLimits.Images.Count }, () => getRandomItem(this.mockData.offerImages));
  }

  public generate(): string {
    const title = getRandomItem(this.mockData.titles);
    const description = getRandomItem(this.mockData.descriptions);
    const publicationDate = dayjs()
      .subtract(generateRandomValue(OfferGenerationSettings.PublicationAge.MinimumDays, OfferGenerationSettings.PublicationAge.MaximumDays), 'day')
      .toISOString();
    const city = getRandomItem(Object.values(City));
    const previewImage = getRandomItem(this.mockData.offerImages);
    const images = this.getImages();
    const isPremium = getRandomItem(BOOLEAN_VALUES);
    const isFavorite = getRandomItem(BOOLEAN_VALUES);
    const rating = generateRandomValue(
      OfferGenerationSettings.Rating.Minimum,
      OfferGenerationSettings.Rating.Maximum,
      OfferGenerationSettings.Rating.DecimalPlaces,
    );
    const housingType = getRandomItem(Object.values(HousingType));
    const roomsCount = generateRandomValue(OfferGenerationSettings.Rooms.Minimum, OfferGenerationSettings.Rooms.Maximum);
    const guestsCount = generateRandomValue(OfferGenerationSettings.Guests.Minimum, OfferGenerationSettings.Guests.Maximum);
    const rentPrice = generateRandomValue(OfferGenerationSettings.Price.Minimum, OfferGenerationSettings.Price.Maximum);
    const amenities = getRandomItems(Object.values(Amenity));
    const userName = getRandomItem(this.mockData.users);
    const userEmail = getRandomItem(this.mockData.emails);
    const userAvatar = getRandomItem(this.mockData.avatars);
    const userType = getRandomItem(Object.values(UserType));
    const commentsCount = generateRandomValue(OfferGenerationSettings.Comments.Minimum, OfferGenerationSettings.Comments.Maximum);
    const { latitude, longitude } = CITY_COORDINATES[city];

    return [
      title,
      description,
      publicationDate,
      city,
      previewImage,
      images.join(';'),
      isPremium,
      isFavorite,
      rating,
      housingType,
      roomsCount,
      guestsCount,
      rentPrice,
      amenities.join(';'),
      userName,
      userEmail,
      userAvatar,
      'password',
      userType,
      commentsCount,
      `${latitude};${longitude}`,
    ].join('\t');
  }
}
