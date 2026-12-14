import { env } from "../config/env.js";
import { connectDB, disconnectDB } from "../config/db.js";
import { Plan } from "../models/Plan.js";
import { Admin } from "../models/Admin.js";

const plans = [
  {
    name: "Starter",
    slug: "starter",
    tagline: "For a single store finding its footing.",
    price: 6999,
    priceLabel: "₹6,999",
    aiModuleLimit: 4,
    unit: "/ store / month",
    features: [
      "Up to 8 camera feeds",
      "4 AI modules of your choice",
      "Real-time alerts on dashboard",
      "30-day video retention",
      "Dashboard for up to 3 branches",
      "1 user account",
      "Email and chat support",
    ],
    badge: "",
    order: 1,
    active: true,
  },
  {
    name: "Growth",
    slug: "growth",
    tagline: "For multi-store teams that need evidence fast.",
    price: 11999,
    priceLabel: "₹11,999",
    aiModuleLimit: 8,
    unit: "/ store / month",
    features: [
      "Up to 20 camera feeds",
      "8 AI modules of your choice",
      "Mobile and dashboard alerts",
      "15-second evidence clip per alert",
      "60-day video retention",
      "Staff metrics, queue and footfall insights",
      "Dashboard for up to 10 branches",
      "5 user accounts",
    ],
    badge: "Most chosen",
    order: 2,
    active: true,
  },
  {
    name: "Enterprise",
    slug: "enterprise",
    tagline: "For chains with custom security and compliance needs.",
    price: null,
    priceLabel: "Custom",
    aiModuleLimit: 12,
    unit: "pricing",
    features: [
      "Unlimited camera feeds",
      "All AI modules",
      "Custom retention",
      "Multi-location management with SSO",
      "AI Security Assistant and API access",
      "Dedicated success manager",
    ],
    badge: "",
    order: 3,
    active: true,
  },
];

async function run() {
  if (!env.admin.email || !env.admin.password || env.admin.password.length < 8) {
    throw new Error(
      "Set ADMIN_EMAIL and ADMIN_PASSWORD (min 8 chars) in .env before seeding",
    );
  }

  await connectDB();

  for (const plan of plans) {
    await Plan.findOneAndUpdate(
      { slug: plan.slug },
      { $set: plan },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
    console.log(`[seed] plan ${plan.slug} ready`);
  }

  const existing = await Admin.findOne({ email: env.admin.email });
  if (existing) {
    console.log(`[seed] admin ${env.admin.email} already exists (password kept)`);
  } else {
    const passwordHash = await Admin.hashPassword(env.admin.password);
    await Admin.create({
      email: env.admin.email,
      name: env.admin.name,
      passwordHash,
    });
    console.log(`[seed] admin ${env.admin.email} created`);
  }

  await disconnectDB();
  console.log("[seed] done");
}

run().catch(async (error) => {
  console.error("[seed] failed:", error.message);
  await disconnectDB().catch(() => {});
  process.exit(1);
});
