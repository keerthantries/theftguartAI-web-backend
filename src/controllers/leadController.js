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

function normalizeModules(value) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item ?? "").trim()).filter(Boolean);
  }
  if (typeof value === "string" && value.trim()) {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) {
        return parsed.map((item) => String(item ?? "").trim()).filter(Boolean);
      }
    } catch {
      /* treat as comma-separated list */
    }
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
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
    aiModules: normalizeModules(body.aiModules),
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

  const lead = await Lead.findById(req.params.id);
  if (!lead) throw httpError(404, "not_found", "Lead not found");

  if (req.body.status !== undefined && req.body.status !== lead.status) {
    const flow = ["new", "contacted", "qualified", "closed"];
    const currentIndex = flow.indexOf(lead.status);
    if (currentIndex === -1 || req.body.status !== flow[currentIndex + 1]) {
      throw httpError(
        422,
        "validation_failed",
        "Status can only move forward one stage at a time",
        [{ field: "status", message: "Status can only move forward one stage at a time" }],
      );
    }
    lead.status = req.body.status;
  }

  if (req.body.source !== undefined) {
    const source = String(req.body.source).trim();
    if (lead.sourceLocked) {
      if (source !== lead.source) {
        throw httpError(
          422,
          "validation_failed",
          "Lead source can only be changed once",
          [{ field: "source", message: "Lead source can only be changed once" }],
        );
      }
    } else if (source !== lead.source) {
      lead.source = source;
      lead.sourceLocked = true;
    }
  }

  if (req.body.notes !== undefined) lead.notes = req.body.notes;
  await lead.save();
  res.json({ ok: true, lead });
});
