import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";

import { db } from "@/db";
import { link } from "@/db/schema";
import { createLinkToken } from "@/lib/link-token";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

// brute-force guard: 5 attempts per 5 minutes, per link+IP
const verifyLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(5, "5 m"),
  prefix: "ratelimit:verify",
});

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ shortCode: string }> },
) {
  const { shortCode } = await params;
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";

  const { success } = await verifyLimiter.limit(`${shortCode}:${ip}`);
  if (!success) {
    return NextResponse.json({ error: "Too many attempts — try again later" }, { status: 429 });
  }

  const { password } = await req.json();

  const [matched] = await db.select().from(link).where(eq(link.shortCode, shortCode)).limit(1);

  if (!matched || !matched.password) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const isValid = await bcrypt.compare(password ?? "", matched.password);
  if (!isValid) {
    return NextResponse.json({ error: "Incorrect password" }, { status: 401 });
  }

  const token = await createLinkToken(shortCode, matched.passwordUpdatedAt.getTime());
  const res = NextResponse.json({ success: true });
  res.cookies.set(`link_auth_${shortCode}`, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 3600,
    path: "/",
  });
  return res;
}