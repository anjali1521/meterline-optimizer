
import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";

const redis = Redis.fromEnv();

const limiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(5, "10 m"),
  prefix: "meterline:rate-limit",
});

export async function checkRateLimit(identifier: string) {
  return await limiter.limit(identifier);
}
