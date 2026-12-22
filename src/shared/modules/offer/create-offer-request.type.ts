import { Request } from 'express';
import { RequestBody, RequestParams } from '../../libs/rest/index.js';
import { CreateOfferRequestDto } from './dto/create-offer-request.dto.js';

export type CreateOfferRequest = Request<RequestParams, RequestBody, CreateOfferRequestDto>;
