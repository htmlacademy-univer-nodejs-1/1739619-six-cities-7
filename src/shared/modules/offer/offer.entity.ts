import { defaultClasses, DocumentType, getModelForClass, modelOptions, prop } from '@typegoose/typegoose';
import { Types } from 'mongoose';
import { City, HousingType, Amenity } from '../../types/index.js';
import { UserEntity } from '../user/index.js';
import { OfferLimits } from '../../constants/validation.constant.js';

@modelOptions({ schemaOptions: { _id: false } })
class Coordinates {
  @prop({ required: true })
  public latitude!: number;

  @prop({ required: true })
  public longitude!: number;
}

@modelOptions({
  schemaOptions: {
    collection: 'offers',
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_document, result) => {
        delete result.ratingSum;
        return result;
      },
    },
    toObject: {
      virtuals: true,
      transform: (_document, result) => {
        delete result.ratingSum;
        return result;
      },
    },
  }
})
export class OfferEntity extends defaultClasses.TimeStamps implements defaultClasses.Base {
  public _id: Types.ObjectId;
  public id: string;

  @prop({ required: true, minlength: OfferLimits.Title.MinimumLength, maxlength: OfferLimits.Title.MaximumLength })
  public title!: string;

  @prop({ required: true, minlength: OfferLimits.Description.MinimumLength, maxlength: OfferLimits.Description.MaximumLength })
  public description!: string;

  @prop({ required: true, default: Date.now })
  public publicationDate!: Date;

  @prop({ required: true, type: String, enum: City })
  public city!: City;

  @prop({ required: true })
  public previewImage!: string;

  @prop({ required: true, type: () => [String] })
  public images!: string[];

  @prop({ required: true })
  public isPremium!: boolean;

  @prop({ default: 0 })
  public rating!: number;

  @prop({ default: 0, select: false })
  public ratingSum!: number;

  @prop({ required: true, type: String, enum: HousingType })
  public housingType!: HousingType;

  @prop({ required: true, min: OfferLimits.Rooms.Minimum, max: OfferLimits.Rooms.Maximum })
  public roomsCount!: number;

  @prop({ required: true, min: OfferLimits.Guests.Minimum, max: OfferLimits.Guests.Maximum })
  public guestsCount!: number;

  @prop({ required: true, min: OfferLimits.Price.Minimum, max: OfferLimits.Price.Maximum })
  public rentPrice!: number;

  @prop({ required: true, type: () => [String], enum: Amenity })
  public amenities!: Amenity[];

  @prop({ required: true, ref: () => UserEntity })
  public author!: Types.ObjectId;

  @prop({ default: 0 })
  public commentsCount!: number;

  @prop({ required: true })
  public coordinates!: Coordinates;

  public get isFavorite(): boolean {
    return Boolean((this as DocumentType<OfferEntity>).$locals.isFavorite);
  }
}

export const OfferModel = getModelForClass(OfferEntity);
