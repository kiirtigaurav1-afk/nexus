import { Router } from "express";
import { seedController } from "./seed.controller";

const router = Router();

router.post("/demo",    seedController.seedDemo);
router.post("/fintech", seedController.seedFintechData);
router.post("/health",  seedController.seedHealthData);

export default router;