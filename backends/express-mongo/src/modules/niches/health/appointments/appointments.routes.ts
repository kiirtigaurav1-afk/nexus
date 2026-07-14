import { Router } from "express";
import { authenticate } from "../../../../shared/middleware/auth.middleware";
import { appointmentsController } from "./appointments.controller";

const router = Router();

router.use(authenticate);

router.get("/",          appointmentsController.findAll);
router.post("/",         appointmentsController.create);
router.get("/stats",     appointmentsController.stats);
router.patch("/:id/status", appointmentsController.updateStatus);

export default router;
