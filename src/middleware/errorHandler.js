import { env } from "../config/env.js";

export function notFound(req, res) {
  res.status(404).json({
    ok: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(error, _req, res, _next) {
  let status = error.status || 500;
  let message = error.message || "Something went wrong";
  let details = error.details;

  if (error.name === "ValidationError") {
    status = 422;
    message = "Validation failed";
    details = Object.values(error.errors).map((item) => ({
      field: item.path,
      message: item.message,
    }));
  } else if (error.name === "CastError") {
    status = 400;
    message = "Invalid identifier";
  } else if (error.code === 11000) {
    status = 409;
    const field = Object.keys(error.keyPattern || {})[0] || "field";
    message = `A record with this ${field} already exists`;
  } else if (
    error.name === "MongooseError" ||
    error.name === "MongoNetworkError" ||
    error.name === "MongoServerSelectionError" ||
    /buffering timed out|before running operations/i.test(error.message)
  ) {
    status = 503;
    message = "Service temporarily unavailable";
  }

  if (status >= 500) {
    console.error("[error]", error);
    if (env.isProduction) message = "Something went wrong";
  }

  const body = { ok: false, message };
  if (details) body.errors = details;
  res.status(status).json(body);
}
