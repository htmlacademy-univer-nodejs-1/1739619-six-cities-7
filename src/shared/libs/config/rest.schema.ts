import Joi from 'joi';

export type RestSchema = {
  PORT: number;
  SALT: string;
  DB_HOST: string;
  DB_USER: string;
  DB_PASSWORD: string;
  DB_PORT: string;
  DB_NAME: string;
  UPLOAD_DIRECTORY: string;
  JWT_SECRET: string;
  PUBLIC_URL: string;
}

export const configRestSchema = Joi.object<RestSchema>({
  PORT: Joi.number().port().required(),
  SALT: Joi.string().required(),
  DB_HOST: Joi.string().ip({ cidr: 'forbidden' }).required(),
  DB_USER: Joi.string().allow('').required(),
  DB_PASSWORD: Joi.string().allow('').required(),
  DB_PORT: Joi.number().port().cast('string').required(),
  DB_NAME: Joi.string().required(),
  UPLOAD_DIRECTORY: Joi.string().required(),
  JWT_SECRET: Joi.string().required(),
  PUBLIC_URL: Joi.string().uri({ scheme: ['http', 'https'] }).replace(/\/+$/, '').required(),
}).required();
