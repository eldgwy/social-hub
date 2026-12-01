import { z } from 'zod';

export type ZodDtoClass<T extends z.ZodType> = {
  new (): z.output<T>;
  readonly schema: T;
};

export function createZodDto<T extends z.ZodType>(
  schema: T,
): ZodDtoClass<T> {
  return Object.assign(class ZodDto {}, { schema }) as unknown as ZodDtoClass<T>;
}