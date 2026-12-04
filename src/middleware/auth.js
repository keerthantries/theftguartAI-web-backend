import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { Admin } from "../models/Admin.js";
import { httpError } from "../utils/httpError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const ISSUER = "darshaai-api";
const AUDIENCE = "darshaai-admin";

export function signToken(admin) {
  return jwt.sign(
    { sub: admin.id, email: admin.email, role: "admin" },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn, issuer: ISSUER, audience: AUDIENCE },
  );
}

export const requireAuth = asyncHandler(async (req, _res, next) => {
  const header = req.get("authorization") || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    throw httpError(401, "unauthorized", "Missing bearer token");
  }

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret, {
      issuer: ISSUER,
      audience: AUDIENCE,
    });
  } catch {
    throw httpError(401, "invalid_token", "Session expired or invalid");
  }

  const admin = await Admin.findOne({ _id: payload.sub, active: true });
  if (!admin) {
    throw httpError(401, "invalid_token", "Admin account is not active");
  }

  req.admin = admin;
  return next();
});
