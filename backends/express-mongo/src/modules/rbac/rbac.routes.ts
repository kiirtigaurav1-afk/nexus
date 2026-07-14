import { Router } from "express";
import { authenticate, requireRole } from "../../shared/middleware/auth.middleware";
import { rbacController } from "./rbac.controller";

const router = Router();

router.use(authenticate, requireRole("super-admin", "admin"));

router.post("/roles", rbacController.createRole);
router.get("/roles", rbacController.findRoles);
router.post("/roles/assign", rbacController.assignRole);
router.delete("/roles/:userId/:roleName", rbacController.revokeRole);

export default router;