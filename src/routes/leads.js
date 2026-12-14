import { Router } from "express";
import { body, param, query } from "express-validator";
import { validate } from "../middleware/validate.js";
import { requireAuth } from "../middleware/auth.js";
import { leadLimiter } from "../middleware/rateLimit.js";
import { honeypotGuard } from "../middleware/honeypot.js";
import { LEAD_STATUSES } from "../models/Lead.js";
import * as leads from "../controllers/leadController.js";

const router = Router();

router.post(
  "/",
  leadLimiter,
  honeypotGuard,
  [
    body("firstName")
      .trim()
      .isLength({ min: 1, max: 60 })
      .withMessage("Name is required"),
    body("email")
      .trim()
      .isEmail()
      .withMessage("Please enter a valid email address.")
      .isLength({ max: 120 })
      .normalizeEmail(),
    body("phone")
      .trim()
      .custom((value) => {
        const digits = String(value || "").replace(/\D/g, "");
        return digits.length >= 10 && digits.length <= 20;
      })
      .withMessage("Enter a valid phone number with at least 10 digits"),
    body("businessType").optional().trim().isLength({ max: 60 }),
    body("location")
      .trim()
      .isLength({ min: 1, max: 80 })
      .withMessage("Location is required"),
    body("message").optional().trim().isLength({ max: 1000 }),
    body("consent")
      .custom((value) => value === true || value === "true" || value === "on")
      .withMessage("Consent is required"),
    body("plan").optional().trim().isLength({ max: 60 }),
    body("planSlug").optional().trim().isLength({ max: 60 }),
    body("aiModules").optional(),
    body("company_website").optional().trim().isLength({ max: 200 }),
    body("_gotcha").optional().trim().isLength({ max: 200 }),
  ],
  validate,
  leads.create,
);

router.get(
  "/",
  requireAuth,
  [
    query("page").optional().isInt({ min: 1 }).toInt(),
    query("limit").optional().isInt({ min: 1, max: 100 }).toInt(),
    query("status").optional().isIn(LEAD_STATUSES),
    query("plan").optional().trim().isLength({ max: 60 }),
    query("q").optional().trim().isLength({ max: 100 }),
  ],
  validate,
  leads.list,
);

router.get(
  "/:id",
  requireAuth,
  [param("id").isMongoId().withMessage("Invalid lead id")],
  validate,
  leads.getOne,
);

router.patch(
  "/:id",
  requireAuth,
  [
    param("id").isMongoId().withMessage("Invalid lead id"),
    body("status").optional().isIn(LEAD_STATUSES),
    body("notes").optional().trim().isLength({ max: 2000 }),
    body("source").optional().trim().isLength({ max: 60 }),
  ],
  validate,
  leads.update,
);

export default router;
