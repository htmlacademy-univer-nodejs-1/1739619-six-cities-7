import type { CityName, Location, Type } from './types';

export type ApiUser = {
  id: string;
  name: string;
  email: string;
  avatarPath: string;
  type: 'regular' | 'pro';
};

export type ApiOfferSummary = {
  id: string;
  title: string;
  rentPrice: number;
  housingType: Type;
  city: CityName;
  previewImage: string;
  isPremium: boolean;
  isFavorite: boolean;
  publicationDate: string;
  rating: number;
  commentsCount: number;
};

export type ApiOffer = ApiOfferSummary & {
  description: string;
  images: string[];
  roomsCount: number;
  guestsCount: number;
  amenities: string[];
  coordinates: Location;
  author: ApiUser;
};

export type ApiComment = {
  id: string;
  text: string;
  publicationDate: string;
  rating: number;
  author: ApiUser;
};
