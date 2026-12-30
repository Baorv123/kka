import crypto from "crypto";
import { getRedisClient } from "./_redis.js";

const TTL_SECONDS = 3 * 24 * 60 * 60; // 3 ngày

export default async function handler(req, res) {
  if (req.method !== "POST" && req.method !== "GET") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  try {
    const redis = getRedisClient();
    const label =
      (req.method === "POST" ? req.body?.label : req.query?.label) || "default";

    const apiKey = `gb_${crypto.randomBytes(18).toString("base64url")}`;
    const now = Date.now();
    const record = {
      key: apiKey,
      label: String(label).slice(0, 64),
      createdAt: new Date(now).toISOString(),
      expiresAt: new Date(now + TTL_SECONDS * 1000).toISOString(),
      ttlSeconds: TTL_SECONDS,
    };

    await redis.set(`apikey:${apiKey}`, record, { ex: TTL_SECONDS });
    return res.status(201).json({ ok: true, ...record });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err?.message || "Server error" });
  }
}
