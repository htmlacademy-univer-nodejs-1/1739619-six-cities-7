import Joi from 'joi';
import { Amenity, City, Coordinates, HousingType } from '../../../types/index.js';
import { CoordinateLimits, OfferLimits } from '../../../constants/validation.constant.js';

export class CreateOfferRequestDto {
  public static schema = Joi.object({
    title: Joi.string().min(OfferLimits.Title.MinimumLength).max(OfferLimits.Title.MaximumLength).required(),
    description: Joi.string().min(OfferLimits.Description.MinimumLength).max(OfferLimits.Description.MaximumLength).required(),
    city: Joi.string().valid(...Object.values(City)).required(),
    previewImage: Joi.string().uri().required(),
    images: Joi.array().items(Joi.string().uri()).length(OfferLimits.Images.Count).required(),
    isPremium: Joi.boolean().required(),
    housingType: Joi.string().valid(...Object.values(HousingType)).required(),
    roomsCount: Joi.number().integer().min(OfferLimits.Rooms.Minimum).max(OfferLimits.Rooms.Maximum).required(),
    guestsCount: Joi.number().integer().min(OfferLimits.Guests.Minimum).max(OfferLimits.Guests.Maximum).required(),
    rentPrice: Joi.number().min(OfferLimits.Price.Minimum).max(OfferLimits.Price.Maximum).required(),
    amenities: Joi.array().items(Joi.string().valid(...Object.values(Amenity))).min(OfferLimits.Amenities.MinimumCount).unique().required(),
    coordinates: Joi.object({
      latitude: Joi.number().min(CoordinateLimits.Latitude.Minimum).max(CoordinateLimits.Latitude.Maximum).required(),
      longitude: Joi.number().min(CoordinateLimits.Longitude.Minimum).max(CoordinateLimits.Longitude.Maximum).required(),
    }).required(),
  }).required();

  public title: string;
  public description: string;
  public city: City;
  public previewImage: string;
  public images: string[];
  public isPremium: boolean;
  public housingType: HousingType;
  public roomsCount: number;
  public guestsCount: number;
  public rentPrice: number;
  public amenities: Amenity[];
  public coordinates: Coordinates;
}
