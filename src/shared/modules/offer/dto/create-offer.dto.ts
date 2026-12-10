import Joi from 'joi';
import { CreateOfferRequestDto } from './create-offer-request.dto.js';

export class CreateOfferDto extends CreateOfferRequestDto {
  public static schema = CreateOfferRequestDto.schema.keys({
    publicationDate: Joi.date().iso(),
    author: Joi.string().hex().length(24).required(),
  });

  public publicationDate?: Date;
  public author: string;
}
