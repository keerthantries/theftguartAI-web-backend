/**
 * Bots fill hidden form fields. Accept their request silently so they learn
 * nothing, but skip validation and storage.
 */
export function honeypotGuard(req, res, next) {
  const trap = `${req.body?.company_website || ""}${req.body?._gotcha || ""}`.trim();
  if (trap) return res.status(202).json({ ok: true });
  return next();
}
