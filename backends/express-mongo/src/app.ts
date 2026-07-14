import express, { type Express } from "express";
import cors from "cors";
import { env } from "./config/env";
import { globalErrorHandler } from "./shared/errors/error-handler";

import authRoutes from "./modules/auth/auth.routes";
import usersRoutes from "./modules/users/users.routes";
import tenantsRoutes from "./modules/tenants/tenants.routes";
import rbacRoutes from "./modules/rbac/rbac.routes";
import superAdminRoutes from "./modules/super-admin/super-admin.routes";
import seedRoutes from "./modules/seed/seed.routes";

const app: Express = express();

app.use(cors({ origin: env.corsOrigins, credentials: true }));
app.use(express.json());

// ─── Core routes ─────────────────────────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/tenants", tenantsRoutes);
app.use("/api/rbac", rbacRoutes);
app.use("/api/super-admin", superAdminRoutes);
app.use("/api/seed", seedRoutes);

// ─── Niche routes (loaded per ENABLED_NICHES) ────────────────────────────────
if (env.enabledNiches.includes("health")) {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const apptRoutes = require("./modules/niches/health/appointments/appointments.routes").default;
  app.use("/api/health/appointments", apptRoutes);
}

if (env.enabledNiches.includes("real-estate")) {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const listingsRoutes = require("./modules/niches/real-estate/listings/listings.routes").default;
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const leadsRoutes = require("./modules/niches/real-estate/leads/leads.routes").default;
  app.use("/api/real-estate/listings", listingsRoutes);
  app.use("/api/real-estate/leads",    leadsRoutes);
}

if (env.enabledNiches.includes("fintech")) {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const loansRoutes = require("./modules/niches/fintech/loans/loans.routes").default;
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const drawsRoutes = require("./modules/niches/fintech/draws/draws.routes").default;
  app.use("/api/fintech/loans", loansRoutes);
  app.use("/api/fintech/draws", drawsRoutes);
}

// ─── Global error handler (must be last) ─────────────────────────────────────
app.use(globalErrorHandler);

export default app;