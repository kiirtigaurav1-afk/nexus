import { Router } from "express";
import { authenticate } from "../../../../shared/middleware/auth.middleware";
import { leadsController } from "./leads.controller";

const router = Router();

router.use(authenticate);

router.get("/",             leadsController.findAll);
router.post("/",            leadsController.create);
router.get("/stats",        leadsController.stats);
router.patch("/:id/status", leadsController.updateStatus);

export default router;
