import mongoose from "mongoose";

export const LEAD_STATUSES = [
  "new",
  "contacted",
  "qualified",
  "closed",
  "spam",
];

const leadSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true, maxlength: 60 },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 120,
      index: true,
    },
    phone: { type: String, required: true, trim: true, maxlength: 20 },
    businessType: { type: String, trim: true, maxlength: 60, default: "" },
    location: { type: String, required: true, trim: true, maxlength: 80 },
    message: { type: String, trim: true, maxlength: 1000, default: "" },
    consent: { type: Boolean, required: true },
    plan: {
      slug: { type: String, trim: true, default: null },
      name: { type: String, trim: true, default: null },
      priceLabel: { type: String, trim: true, default: null },
    },
    aiModules: {
      type: [String],
      default: [],
    },
    status: { type: String, enum: LEAD_STATUSES, default: "new", index: true },
    notes: { type: String, trim: true, maxlength: 2000, default: "" },
    source: { type: String, trim: true, maxlength: 60, default: "website" },
    sourceLocked: { type: Boolean, default: false },
    page: { type: String, trim: true, maxlength: 200, default: "" },
    referrer: { type: String, trim: true, maxlength: 500, default: "" },
  },
  { timestamps: true },
);

leadSchema.index({ createdAt: -1 });
leadSchema.index({ "plan.slug": 1 });

leadSchema.set("toJSON", {
  versionKey: false,
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    return ret;
  },
});

export const Lead = mongoose.model("Lead", leadSchema);
