import { Router } from "express";
import { authenticate } from "../../../../shared/middleware/auth.middleware";
import { listingsController } from "./listings.controller";

const router = Router();

router.use(authenticate);

router.get("/",               listingsController.findAll);
router.post("/",              listingsController.create);
router.get("/stats",          listingsController.stats);
router.patch("/:id/status",   listingsController.updateStatus);

export default router;
