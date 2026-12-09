import { ClassConstructor, plainToInstance } from 'class-transformer';
import { Document } from 'mongoose';

export function fillDTO<T>(dto: ClassConstructor<T>, data: unknown[]): T[];
export function fillDTO<T>(dto: ClassConstructor<T>, data: unknown): T;
export function fillDTO<T>(dto: ClassConstructor<T>, data: unknown): T | T[] {
  if (Array.isArray(data)) {
    return data.map((item) => fillDTO(dto, item));
  }
  const plainObject = data instanceof Document ? data.toObject() : data;
  return plainToInstance(dto, plainObject, { excludeExtraneousValues: true });
}
