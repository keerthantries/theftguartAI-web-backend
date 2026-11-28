import { Router } from "express";
import { body, param } from "express-validator";
import { validate } from "../middleware/validate.js";
import { requireAuth } from "../middleware/auth.js";
import * as plans from "../controllers/planController.js";

const router = Router();

const planRules = (required) => [
  required
    ? body("name")
        .trim()
        .isLength({ min: 2, max: 80 })
        .withMessage("Plan name is required")
    : body("name")
        .optional()
        .trim()
        .isLength({ min: 2, max: 80 })
        .withMessage("Plan name is too short"),
  body("slug")
    .optional()
    .trim()
    .matches(/^[a-z0-9-]+$/)
    .withMessage("Use lowercase letters, numbers and dashes"),
  body("tagline").optional().trim().isLength({ max: 160 }),
  body("price")
    .optional({ nullable: true })
    .isFloat({ min: 0 })
    .withMessage("Price must be zero or more")
    .toFloat(),
  body("priceLabel").optional().trim().isLength({ max: 40 }),
  body("unit").optional().trim().isLength({ max: 60 }),
  body("features").optional().isArray({ max: 40 }),
  body("features.*").optional().isString().trim().isLength({ max: 200 }),
  body("badge").optional().trim().isLength({ max: 40 }),
  body("order").optional().isInt({ min: 0 }).toInt(),
  body("active").optional().isBoolean().toBoolean(),
];

router.get("/", plans.listPublic);
router.get("/all", requireAuth, plans.listAll);

router.post("/", requireAuth, planRules(true), validate, plans.create);

router.patch(
  "/:id",
  requireAuth,
  [param("id").isMongoId().withMessage("Invalid plan id"), ...planRules(false)],
  validate,
  plans.update,
);

router.delete(
  "/:id",
  requireAuth,
  [param("id").isMongoId().withMessage("Invalid plan id")],
  validate,
  plans.deactivate,
);

export default router;
