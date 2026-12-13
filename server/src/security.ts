import type { Request, Response, NextFunction } from "express";

/** Block cross-site state-changing requests when Sec-Fetch-Site is present and not same-origin/none. */
export function refuseCrossSiteWrites(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  if (req.method === "GET" || req.method === "HEAD" || req.method === "OPTIONS") {
    next();
    return;
  }
  const site = req.header("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") {
    res.status(403).json({ error: "Cross-site write refused" });
    return;
  }
  next();
}
