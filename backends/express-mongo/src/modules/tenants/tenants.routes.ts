import { Router } from "express";
import { authenticate, requireRole } from "../../shared/middleware/auth.middleware";
import { tenantsController } from "./tenants.controller";

const router = Router();

router.use(authenticate);

router.post("/",         requireRole("super-admin"),              tenantsController.create);
router.get("/",          requireRole("super-admin", "admin"),     tenantsController.findAll);
router.get("/:id",       requireRole("super-admin", "admin"),     tenantsController.findOne);
router.patch("/:id",     requireRole("super-admin", "admin"),     tenantsController.update);
router.patch("/:id/theme", requireRole("super-admin", "admin"),   tenantsController.updateTheme);
router.delete("/:id",    requireRole("super-admin"),              tenantsController.remove);

export default router;