import { Router } from "express";
import { authenticate, requireRole, requireSelfOrRole } from "../../shared/middleware/auth.middleware";
import { usersController } from "./users.controller";

const router = Router();

router.use(authenticate);

router.post("/",   requireRole("super-admin", "admin"),          usersController.create);
router.get("/",    requireRole("super-admin", "admin"),          usersController.findAll);
router.get("/:id", requireSelfOrRole("id", "super-admin", "admin"), usersController.findOne);
router.patch("/:id", requireSelfOrRole("id", "super-admin", "admin"), usersController.update);
router.delete("/:id", requireRole("super-admin"),                usersController.remove);

export default router;