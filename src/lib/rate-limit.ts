import { Ratelimit } from "@upstash/ratelimit";
import { redis } from "@/lib/redis";


// Anonymous users: stricter — 5 links per minute per IP
export const anonymousLinkLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(5, "1 m"),
  prefix: "ratelimit:links:anon",
  analytics: true, // free — gives you a usage dashboard in Upstash console
});

// Signed-in users: more generous — 20 links per minute per user
export const authedLinkLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(20, "1 m"),
  prefix: "ratelimit:links:authed",
  analytics: true,
});