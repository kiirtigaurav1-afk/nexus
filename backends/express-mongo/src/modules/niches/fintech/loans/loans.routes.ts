import { Router } from "express";
import { authenticate, requireRole } from "../../../../shared/middleware/auth.middleware";
import { loansController } from "./loans.controller";

const router = Router();

router.use(authenticate);

router.post("/", loansController.create);
router.get("/", loansController.findAll);
router.get("/:id", loansController.findOne);
router.patch("/:id/status", requireRole("super-admin", "admin", "officer"), loansController.updateStatus);

export default router;