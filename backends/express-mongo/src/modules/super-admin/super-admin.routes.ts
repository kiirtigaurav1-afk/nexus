import { Router } from "express";
import { authenticate, requireRole } from "../../shared/middleware/auth.middleware";
import { superAdminController } from "./super-admin.controller";

const router = Router();

router.use(authenticate, requireRole("super-admin"));

router.get("/dashboard", superAdminController.getDashboard);
router.get("/niches", superAdminController.getNicheList);
router.post("/impersonate/:userId", superAdminController.impersonate);
router.post("/tenants/:tenantId/theme", superAdminController.switchNicheTheme);

export default router;