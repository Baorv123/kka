import crypto from "crypto";
import { Redis } from "@upstash/redis";

const TTL_SECONDS = 3 * 24 * 60 * 60; // 259200s = 3 ngày

function getRedisClient() {
  const url =
    process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;

  if (!url || !token || !url.startsWith("https://")) {
    throw new Error(
      "Missing or invalid UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN"
    );
  }
  return new Redis({ url, token });
}

export default async function handler(req, res) {
  if (req.method !== "POST" && req.method !== "GET") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  try {
    const redis = getRedisClient();
    const label =
      (req.method === "POST" ? req.body?.label : req.query?.label) || "default";

    const randomPart = crypto.randomBytes(18).toString("base64url");
    const apiKey = `gb_${randomPart}`;
    const redisKey = `apikey:${apiKey}`;

    const now = Date.now();
    const record = {
      key: apiKey,
      label: String(label).slice(0, 64),
      createdAt: new Date(now).toISOString(),
      expiresAt: new Date(now + TTL_SECONDS * 1000).toISOString(),
      ttlSeconds: TTL_SECONDS,
    };

    await redis.set(redisKey, record, { ex: TTL_SECONDS });
    return res.status(201).json({ ok: true, ...record });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err?.message || "Internal server error",
    });
  }
}
