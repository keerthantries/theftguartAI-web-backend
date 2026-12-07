import mongoose from "mongoose";
import { Lead } from "../models/Lead.js";
import { Plan } from "../models/Plan.js";
import { httpError } from "../utils/httpError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { escapeRegex } from "../utils/slug.js";
import { sendLeadEmailsInBackground } from "../mail/sendLeadEmails.js";

function isHoneypot(body) {
  return Boolean(
    (body.company_website || "").trim() || (body._gotcha || "").trim(),
  );
}

export const create = asyncHandler(async (req, res) => {
  // Bots fill the hidden field. Accept silently but store nothing.
  if (isHoneypot(req.body)) {
    return res.status(202).json({ ok: true });
  }

  const body = req.body;
  const planSlug = (body.plan || body.planSlug || "").trim().toLowerCase();

  let plan = null;
  if (planSlug) {
    plan = await Plan.findOne({ slug: planSlug, active: true });
    if (!plan) {
      throw httpError(422, "unknown_plan", "Selected plan is not available", [
        { field: "plan", message: "Selected plan is not available" },
      ]);
    }
  }

  const lead = await Lead.create({
    firstName: body.firstName,
    email: body.email,
    phone: body.phone,
    businessType: body.businessType || "",
    location: body.location,
    message: body.message || "",
    consent: body.consent === true || body.consent === "true",
    plan: {
      slug: plan ? plan.slug : null,
      name: plan ? plan.name : null,
      priceLabel: plan ? plan.priceLabel : null,
    },
    aiModules: Array.isArray(body.aiModules)
      ? body.aiModules
      : typeof body.aiModules === "string" && body.aiModules
        ? body.aiModules.split(",").map((m) => m.trim()).filter(Boolean)
        : [],
    status: "new",
    source: (body.source || "website").trim(),
    page: (body.page || "").trim(),
    referrer: (body.referrer || "").trim(),
  });

  res.status(201).json({
    ok: true,
    lead: { id: lead.id, createdAt: lead.createdAt },
  });

  // Emails are best-effort: the lead is already saved and the response sent.
  sendLeadEmailsInBackground(lead);
});

export const list = asyncHandler(async (req, res) => {
  const page = req.query.page || 1;
  const limit = req.query.limit || 20;
  const filter = {};

  if (req.query.status) filter.status = req.query.status;
  if (req.query.plan) filter["plan.slug"] = req.query.plan;

  if (req.query.q) {
    const needle = new RegExp(escapeRegex(req.query.q), "i");
    filter.$or = [
      { firstName: needle },
      { email: needle },
      { phone: needle },
      { location: needle },
    ];
  }

  const [leads, total] = await Promise.all([
    Lead.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Lead.countDocuments(filter),
  ]);

  res.json({
    ok: true,
    leads,
    meta: {
      page,
      limit,
      total,
      pages: Math.max(1, Math.ceil(total / limit)),
    },
  });
});

export const getOne = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw httpError(400, "invalid_id", "Invalid lead id");
  }
  const lead = await Lead.findById(req.params.id);
  if (!lead) throw httpError(404, "not_found", "Lead not found");
  res.json({ ok: true, lead });
});

export const update = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw httpError(400, "invalid_id", "Invalid lead id");
  }

  const changes = {};
  if (req.body.status !== undefined) changes.status = req.body.status;
  if (req.body.notes !== undefined) changes.notes = req.body.notes;
  if (req.body.source !== undefined)
    changes.source = String(req.body.source).trim();

  const lead = await Lead.findByIdAndUpdate(req.params.id, changes, {
    new: true,
    runValidators: true,
  });
  if (!lead) throw httpError(404, "not_found", "Lead not found");
  res.json({ ok: true, lead });
});
