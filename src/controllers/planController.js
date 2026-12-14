import { Plan } from "../models/Plan.js";
import { httpError } from "../utils/httpError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { toSlug } from "../utils/slug.js";

function formatPrice(price) {
  if (price === null || price === undefined) return "Custom";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
}

function readPlanInput(body) {
  const input = {};
  const fields = [
    "name",
    "slug",
    "tagline",
    "price",
    "priceLabel",
    "aiModuleLimit",
    "unit",
    "features",
    "badge",
    "order",
    "active",
  ];

  for (const field of fields) {
    if (body[field] !== undefined) input[field] = body[field];
  }

  if (input.features) {
    input.features = input.features
      .map((item) => String(item).trim())
      .filter(Boolean);
  }

  if (input.price !== undefined) {
    input.price = input.price === null ? null : Number(input.price);
    if (!input.priceLabel) input.priceLabel = formatPrice(input.price);
  }

  if (input.aiModuleLimit !== undefined) {
    const limit = Math.round(Number(input.aiModuleLimit));
    input.aiModuleLimit = Number.isFinite(limit)
      ? Math.min(12, Math.max(1, limit))
      : 4;
  }

  if (input.name && !input.slug) input.slug = toSlug(input.name);

  return input;
}

export const listPublic = asyncHandler(async (_req, res) => {
  const plans = await Plan.find({ active: true }).sort({ order: 1, name: 1 });
  res.json({ ok: true, plans });
});

export const listAll = asyncHandler(async (_req, res) => {
  const plans = await Plan.find().sort({ order: 1, name: 1 });
  res.json({ ok: true, plans });
});

export const create = asyncHandler(async (req, res) => {
  const input = readPlanInput(req.body);
  if (input.aiModuleLimit === undefined) input.aiModuleLimit = 4;
  if (!input.slug || !/^[a-z0-9-]+$/.test(input.slug)) {
    throw httpError(422, "validation_failed", "Invalid plan slug", [
      { field: "slug", message: "Use lowercase letters, numbers and dashes" },
    ]);
  }

  const plan = await Plan.create(input);
  res.status(201).json({ ok: true, plan });
});

export const update = asyncHandler(async (req, res) => {
  const plan = await Plan.findById(req.params.id);
  if (!plan) throw httpError(404, "not_found", "Plan not found");

  const input = readPlanInput(req.body);
  if (input.slug && !/^[a-z0-9-]+$/.test(input.slug)) {
    throw httpError(422, "validation_failed", "Invalid plan slug", [
      { field: "slug", message: "Use lowercase letters, numbers and dashes" },
    ]);
  }

  plan.set(input);
  await plan.save();
  res.json({ ok: true, plan });
});

export const deactivate = asyncHandler(async (req, res) => {
  const plan = await Plan.findByIdAndUpdate(
    req.params.id,
    { active: false },
    { new: true },
  );
  if (!plan) throw httpError(404, "not_found", "Plan not found");
  res.json({ ok: true, plan });
});

export const remove = asyncHandler(async (req, res) => {
  const plan = await Plan.findByIdAndDelete(req.params.id);
  if (!plan) throw httpError(404, "not_found", "Plan not found");
  res.json({ ok: true, plan });
});
