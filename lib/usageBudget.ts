
import { Redis } from "@upstash/redis";

const redis = Redis.fromEnv();

const DAILY_BUDGET_CENTS = 500;
const REQUEST_RESERVATION_CENTS = 5;

export async function checkDailyBudget() {
  const date = new Date().toISOString().slice(0, 10);
  const key = `meterline:daily-budget:${date}`;

  const reserved = await redis.incrby(key, REQUEST_RESERVATION_CENTS);

  if (reserved === REQUEST_RESERVATION_CENTS) {
    await redis.expire(key, 60 * 60 * 48);
  }

  return {
    allowed: reserved <= DAILY_BUDGET_CENTS,
    remaining: Math.max(
      0,
      DAILY_BUDGET_CENTS - reserved
    ) / 100,
  };
}
