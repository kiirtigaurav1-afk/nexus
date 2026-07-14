import { Router } from "express";
import { authenticate, requireRole } from "../../../../shared/middleware/auth.middleware";
import { drawsController } from "./draws.controller";

const router = Router();

router.use(authenticate);

router.post("/", drawsController.request);
router.get("/loan/:loanId", drawsController.findByLoan);
router.patch("/:id/status", requireRole("super-admin", "admin", "officer"), drawsController.updateStatus);

export default router;