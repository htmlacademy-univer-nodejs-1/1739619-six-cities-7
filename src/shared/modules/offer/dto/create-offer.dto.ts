import { CreateOfferRequestDto } from './create-offer-request.dto.js';

export class CreateOfferDto extends CreateOfferRequestDto {
  public publicationDate?: Date;
  public author: string;
}
