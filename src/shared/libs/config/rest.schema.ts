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
}

export const configRestSchema = Joi.object<RestSchema>({
  PORT: Joi.number().port().default(4000),
  SALT: Joi.string().allow('').required(),
  DB_HOST: Joi.string().ip({ cidr: 'forbidden' }).default('127.0.0.1'),
  DB_USER: Joi.string().allow('').required(),
  DB_PASSWORD: Joi.string().allow('').required(),
  DB_PORT: Joi.number().port().cast('string').default('27017'),
  DB_NAME: Joi.string().allow('').default('six-cities'),
  UPLOAD_DIRECTORY: Joi.string().required(),
  JWT_SECRET: Joi.string().required(),
}).required();
