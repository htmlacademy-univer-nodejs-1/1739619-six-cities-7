import Joi from 'joi';
import { Amenity, City, Coordinates, HousingType } from '../../../types/index.js';

export class CreateOfferRequestDto {
  public static schema = Joi.object({
    title: Joi.string().min(10).max(100).required(),
    description: Joi.string().min(20).max(1024).required(),
    city: Joi.string().valid(...Object.values(City)).required(),
    previewImage: Joi.string().uri().required(),
    images: Joi.array().items(Joi.string().uri()).length(6).required(),
    isPremium: Joi.boolean().required(),
    housingType: Joi.string().valid(...Object.values(HousingType)).required(),
    roomsCount: Joi.number().integer().min(1).max(8).required(),
    guestsCount: Joi.number().integer().min(1).max(10).required(),
    rentPrice: Joi.number().min(100).max(100000).required(),
    amenities: Joi.array().items(Joi.string().valid(...Object.values(Amenity))).min(1).unique().required(),
    coordinates: Joi.object({
      latitude: Joi.number().min(-90).max(90).required(),
      longitude: Joi.number().min(-180).max(180).required(),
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
