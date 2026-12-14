import mongoose from "mongoose";

const planSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: /^[a-z0-9-]+$/,
    },
    tagline: { type: String, trim: true, maxlength: 160, default: "" },
    price: { type: Number, default: null, min: 0, max: 9999999 },
    priceLabel: { type: String, trim: true, maxlength: 40, default: "" },
    aiModuleLimit: { type: Number, min: 1, max: 12 },
    unit: {
      type: String,
      trim: true,
      maxlength: 60,
      default: "/ store / month",
    },
    features: {
      type: [String],
      default: [],
      validate: {
        validator: (items) => items.length <= 40,
        message: "Too many features",
      },
    },
    badge: { type: String, trim: true, maxlength: 40, default: "" },
    order: { type: Number, default: 0 },
    active: { type: Boolean, default: true, index: true },
  },
  { timestamps: true },
);

planSchema.index({ active: 1, order: 1 });

planSchema.set("toJSON", {
  versionKey: false,
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    return ret;
  },
});

export const Plan = mongoose.model("Plan", planSchema);
