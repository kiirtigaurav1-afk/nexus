export const env = {
  port: Number(process.env.PORT ?? 4100),
  nodeEnv: process.env.NODE_ENV ?? "development",
  isProd: process.env.NODE_ENV === "production",

  mongoUrl: process.env.MONGO_URL ?? "mongodb://localhost:27017/nexus_dev",
  jwtSecret: process.env.JWT_SECRET ?? "nexus-secret",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "15m",

  corsOrigins: process.env.CORS_ORIGINS
    ? process.env.CORS_ORIGINS.split(",").map((s) => s.trim())
    : true,

  enabledNiches: (process.env.ENABLED_NICHES ?? "fintech")
    .split(",")
    .map((s) => s.trim()),
} as const;