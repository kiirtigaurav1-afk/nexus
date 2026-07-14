import "dotenv/config";
import app from "./app";
import { connectDatabase } from "./database/connection";
import { env } from "./config/env";

async function bootstrap(): Promise<void> {
  await connectDatabase();
  app.listen(env.port, () => {
    console.log(`[express-mongo] API running on port ${env.port}`);
  });
}

bootstrap().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});