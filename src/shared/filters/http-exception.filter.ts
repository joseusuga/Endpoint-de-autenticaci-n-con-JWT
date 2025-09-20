import { ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus } from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const isHttp = exception instanceof HttpException;
    const status = isHttp ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const resp = isHttp ? (exception as HttpException).getResponse() : 'Internal server error';

    response.status(status).json({
      timestamp: new Date().toISOString(),
      statusCode: status,
      message: typeof resp === 'string' ? resp : (resp as any).message || resp,
      path: request.url,
    });
  }
}
