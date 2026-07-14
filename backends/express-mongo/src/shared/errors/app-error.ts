import { HTTP, HttpStatus } from "../constants/http-status";

export class AppError extends Error {
  constructor(
    public readonly message: string,
    public readonly statusCode: HttpStatus = HTTP.BAD_REQUEST
  ) {
    super(message);
    this.name = "AppError";
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string) {
    super(`${resource} not found`, HTTP.NOT_FOUND);
  }
}

export class ConflictError extends AppError {
  constructor(resource: string) {
    super(`${resource} already exists`, HTTP.CONFLICT);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "Authentication required") {
    super(message, HTTP.UNAUTHORIZED);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "You do not have permission to perform this action") {
    super(message, HTTP.FORBIDDEN);
  }
}