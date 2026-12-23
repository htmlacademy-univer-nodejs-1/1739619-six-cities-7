import { BACKEND_URL } from './api';
import { CityLocation } from './const';
import type { ApiComment, ApiOffer, ApiOfferSummary, ApiUser } from './types/api';
import type { Comment, NewOffer, Offer, OfferSummary, User } from './types/types';

export const adaptUser = (user: ApiUser): User => ({
  name: user.name,
  email: user.email,
  avatarUrl: new URL(user.avatarPath, BACKEND_URL).href,
  isPro: user.type === 'pro',
});

export const adaptOfferSummary = (offer: ApiOfferSummary): OfferSummary => ({
  id: offer.id,
  title: offer.title,
  price: offer.rentPrice,
  type: offer.housingType,
  city: { name: offer.city, location: CityLocation[offer.city] },
  previewImage: offer.previewImage,
  isPremium: offer.isPremium,
  isFavorite: offer.isFavorite,
  rating: offer.rating,
});

export const adaptOffer = (offer: ApiOffer): Offer => ({
  ...adaptOfferSummary(offer),
  description: offer.description,
  images: offer.images,
  bedrooms: offer.roomsCount,
  maxAdults: offer.guestsCount,
  goods: offer.amenities,
  location: offer.coordinates,
  host: adaptUser(offer.author),
});

export const adaptComment = (comment: ApiComment): Comment => ({
  id: comment.id,
  comment: comment.text,
  date: comment.publicationDate,
  rating: comment.rating,
  user: adaptUser(comment.author),
});

export const createOfferPayload = (offer: NewOffer) => ({
  title: offer.title,
  description: offer.description,
  city: offer.city.name,
  previewImage: offer.previewImage,
  images: offer.images,
  isPremium: offer.isPremium,
  housingType: offer.type,
  roomsCount: offer.bedrooms,
  guestsCount: offer.maxAdults,
  rentPrice: offer.price,
  amenities: offer.goods,
  coordinates: offer.location,
});
