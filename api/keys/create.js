import crypto from "crypto";
import { Redis } from "@upstash/redis";

const redis = Redis.fromEnv();
const TTL_SECONDS = 3 * 24 * 60 * 60; // 259200s = 3 ngày

export default async function handler(req, res) {
  if (req.method !== "POST" && req.method !== "GET") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  try {
    const label =
      (req.method === "POST" ? req.body?.label : req.query?.label) || "default";

    const randomPart = crypto.randomBytes(18).toString("base64url");
    const apiKey = `gb_${randomPart}`;
    const redisKey = `apikey:${apiKey}`;

    const now = Date.now();
    const expiresAt = now + TTL_SECONDS * 1000;

    const record = {
      key: apiKey,
      label: String(label).slice(0, 64),
      createdAt: new Date(now).toISOString(),
      expiresAt: new Date(expiresAt).toISOString(),
      ttlSeconds: TTL_SECONDS,
    };

    await redis.set(redisKey, record, { ex: TTL_SECONDS });

    return res.status(201).json({
      ok: true,
      ...record,
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err?.message || "Internal server error",
    });
  }
}
