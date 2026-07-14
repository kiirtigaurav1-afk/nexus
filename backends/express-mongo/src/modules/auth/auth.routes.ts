import { Router } from "express";
import { authenticate } from "../../shared/middleware/auth.middleware";
import { authController } from "./auth.controller";

const router = Router();

router.post("/login",           authController.login);
router.post("/register",        authController.register);
router.post("/refresh",         authController.refresh);
router.post("/logout",          authenticate, authController.logout);
router.get("/me",               authenticate, authController.me);
router.patch("/profile",        authenticate, authController.updateProfile);
router.post("/change-password", authenticate, authController.changePassword);

export default router;