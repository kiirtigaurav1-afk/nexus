export const MSG = {
  // Auth
  INVALID_CREDENTIALS: "Invalid email or password",
  TOKEN_MISSING: "No authentication token provided",
  TOKEN_INVALID: "Invalid or expired token",
  UNAUTHORIZED: "Authentication required",

  // Authorization
  FORBIDDEN: "You do not have permission to perform this action",
  ROLE_REQUIRED: (roles: string[]) => `Required role: ${roles.join(" or ")}`,

  // CRUD generic
  NOT_FOUND: (resource: string) => `${resource} not found`,
  ALREADY_EXISTS: (resource: string) => `${resource} already exists`,
  CREATED: (resource: string) => `${resource} created successfully`,
  UPDATED: (resource: string) => `${resource} updated successfully`,
  DELETED: (resource: string) => `${resource} deleted successfully`,

  // Validation
  VALIDATION_FAILED: "Validation failed",

  // Server
  INTERNAL_ERROR: "Internal server error",
  SEEDER_DISABLED: "Seeder is disabled in production",
} as const;