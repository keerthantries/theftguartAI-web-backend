import { Admin } from "../models/Admin.js";
import { signToken } from "../middleware/auth.js";
import { httpError } from "../utils/httpError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const login = asyncHandler(async (req, res) => {
  const email = req.body.email;
  const password = req.body.password;

  const admin = await Admin.findOne({ email }).select("+passwordHash");
  if (!admin || !admin.active) {
    // Burn roughly the same time as a real bcrypt compare.
    await Admin.hashPassword(password).catch(() => {});
    throw httpError(401, "invalid_credentials", "Invalid email or password");
  }

  const matches = await admin.comparePassword(password);
  if (!matches) {
    throw httpError(401, "invalid_credentials", "Invalid email or password");
  }

  admin.lastLoginAt = new Date();
  await admin.save({ validateBeforeSave: false });

  res.json({
    ok: true,
    token: signToken(admin),
    admin: { id: admin.id, email: admin.email, name: admin.name },
  });
});

export const me = asyncHandler(async (req, res) => {
  res.json({
    ok: true,
    admin: { id: req.admin.id, email: req.admin.email, name: req.admin.name },
  });
});
