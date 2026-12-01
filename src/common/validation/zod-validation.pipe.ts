import {
  ArgumentMetadata,
  BadRequestException,
  Injectable,
  PipeTransform,
} from '@nestjs/common';
import { ZodDtoClass } from './zod-dto';
import z from 'zod';

@Injectable()
export class ZodValidationPipe implements PipeTransform {
  transform(value: unknown, metadata: ArgumentMetadata): unknown {
    const metatype = metadata.metatype as ZodDtoClass<any> | undefined;
    const schema = metatype?.schema;

    // No Zod schema attached to this DTO.
    if (!schema) {
      return value;
    }

    const result = schema.safeParse(value);

    if (!result.success) {
      throw new BadRequestException({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Request validation failed',
          details: result.error.issues.map((issue: z.ZodIssue) => ({
            field: issue.path.length
              ? issue.path.map(String).join('.')
              : '$',
            message: issue.message,
          })),
        },
      });
    }

    // Return parsed data, including Zod transformations.
    return result.data;
  }
}