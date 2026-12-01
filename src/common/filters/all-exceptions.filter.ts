import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';

type ErrorResponse = {
  success: false;
  error: {
    code: string;
    message: string;
    details: Array<{
      field: string;
      message: string;
    }>;
  };
};

type UnknownRecord = Record<string, unknown>;

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();

    const response = context.getResponse<{
      status: (code: number) => {
        json: (body: ErrorResponse | UnknownRecord) => void;
      };
    }>();

    const isHttpException = exception instanceof HttpException;

    const status = isHttpException
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;

    if (status >= HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(
        'An unexpected server exception occurred',
        exception instanceof Error ? exception.stack : undefined,
      );
    }

    const exceptionResponse = isHttpException
      ? exception.getResponse()
      : undefined;

    // Preserve an existing standardized client error response.
    if (
      status < HttpStatus.INTERNAL_SERVER_ERROR &&
      this.isRecord(exceptionResponse) &&
      exceptionResponse.success === false &&
      this.isRecord(exceptionResponse.error)
    ) {
      response.status(status).json(exceptionResponse);
      return;
    }

    const message = this.getMessage(exceptionResponse, status);
    const details = this.getDetails(exceptionResponse);

    response.status(status).json({
      success: false,
      error: {
        code: this.getErrorCode(status),
        message,
        details,
      },
    });
  }

  private isRecord(value: unknown): value is UnknownRecord {
    return (
      typeof value === 'object' &&
      value !== null &&
      !Array.isArray(value)
    );
  }

  private getMessage(
    exceptionResponse: unknown,
    status: number,
  ): string {
    if (status >= HttpStatus.INTERNAL_SERVER_ERROR) {
      return 'Internal server error';
    }

    if (status === HttpStatus.NOT_FOUND) {
      return 'The requested resource was not found';
    }

    if (typeof exceptionResponse === 'string') {
      return exceptionResponse;
    }

    if (this.isRecord(exceptionResponse)) {
      const message = exceptionResponse.message;

      if (typeof message === 'string') {
        return message;
      }

      if (Array.isArray(message)) {
        return 'Request validation failed';
      }
    }

    return this.getDefaultMessage(status);
  }

  private getDetails(
    exceptionResponse: unknown,
  ): ErrorResponse['error']['details'] {
    if (!this.isRecord(exceptionResponse)) {
      return [];
    }

    const message = exceptionResponse.message;

    if (!Array.isArray(message)) {
      return [];
    }

    return message.map((item) => ({
      field: '$',
      message: String(item),
    }));
  }

  private getErrorCode(status: number): string {
    switch (status) {
      case HttpStatus.BAD_REQUEST:
        return 'BAD_REQUEST';
      case HttpStatus.UNAUTHORIZED:
        return 'UNAUTHORIZED';
      case HttpStatus.FORBIDDEN:
        return 'FORBIDDEN';
      case HttpStatus.NOT_FOUND:
        return 'RESOURCE_NOT_FOUND';
      case HttpStatus.CONFLICT:
        return 'CONFLICT';
      case HttpStatus.UNPROCESSABLE_ENTITY:
        return 'UNPROCESSABLE_ENTITY';
      case HttpStatus.TOO_MANY_REQUESTS:
        return 'TOO_MANY_REQUESTS';
      default:
        return status >= HttpStatus.INTERNAL_SERVER_ERROR
          ? 'INTERNAL_SERVER_ERROR'
          : 'HTTP_ERROR';
    }
  }

  private getDefaultMessage(status: number): string {
    switch (status) {
      case HttpStatus.BAD_REQUEST:
        return 'Bad request';
      case HttpStatus.UNAUTHORIZED:
        return 'Unauthorized';
      case HttpStatus.FORBIDDEN:
        return 'Forbidden';
      case HttpStatus.NOT_FOUND:
        return 'The requested resource was not found';
      case HttpStatus.CONFLICT:
        return 'A conflict occurred';
      case HttpStatus.UNPROCESSABLE_ENTITY:
        return 'The request could not be processed';
      case HttpStatus.TOO_MANY_REQUESTS:
        return 'Too many requests';
      default:
        return 'Request failed';
    }
  }
}