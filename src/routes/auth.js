import { Router } from "express";
import { body } from "express-validator";
import { validate } from "../middleware/validate.js";
import { requireAuth } from "../middleware/auth.js";
import { loginLimiter } from "../middleware/rateLimit.js";
import * as auth from "../controllers/authController.js";

const router = Router();

router.post(
  "/login",
  loginLimiter,
  [
    body("email")
      .trim()
      .isEmail()
      .withMessage("Enter a valid email address")
      .normalizeEmail(),
    body("password")
      .isString()
      .isLength({ min: 8 })
      .withMessage("Password is required"),
  ],
  validate,
  auth.login,
);

router.get("/me", requireAuth, auth.me);

export default router;
