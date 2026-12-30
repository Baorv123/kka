import { Redis } from "@upstash/redis";

const redis = Redis.fromEnv();

export default async function handler(req, res) {
  const apiKey = String(req.query?.key || req.headers["x-api-key"] || "").trim();
  if (!apiKey) {
    return res.status(400).json({ ok: false, valid: false, error: "Missing key" });
  }

  try {
    const redisKey = `apikey:${apiKey}`;
    const data = await redis.get(redisKey);
    if (!data) {
      return res.status(404).json({ ok: true, valid: false, reason: "expired_or_not_found" });
    }

    const ttl = await redis.ttl(redisKey);
    return res.status(200).json({
      ok: true,
      valid: true,
      ttlSeconds: ttl,
      data,
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err?.message || "Error" });
  }
}
