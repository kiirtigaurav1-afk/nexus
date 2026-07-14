import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from "@nestjs/common";
import type { FastifyReply } from "fastify";
import type { ApiError } from "@nexus/types";

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const reply = ctx.getResponse<FastifyReply>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = "Internal server error";
    let errors: Record<string, string[]> | undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse() as any;
      message = typeof res === "string" ? res : res.message ?? message;
      if (Array.isArray(res.message)) {
        message = "Validation failed";
        errors = { validation: res.message };
      }
    } else if (exception instanceof Error) {
      message = exception.message;
    }

    const body: ApiError = {
      success: false,
      message,
      statusCode: status,
      ...(errors && { errors }),
    };

    reply.status(status).send(body);
  }
}