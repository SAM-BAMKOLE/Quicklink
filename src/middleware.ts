import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { link, click } from "@/db/schema";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { hashIp } from "@/lib/hash-ip";
import { parseUserAgent } from "@/lib/parse-user-agent";
import { RESERVED_SLUGS } from "@/lib/reserved-slugs";
import { verifyLinkToken } from "@/lib/link-token";

export const config = {
  matcher: "/:shortCode((?!api|_next|favicon.ico).*)",
};

export async function middleware(req: NextRequest) {
  const pathname = req.nextUrl.pathname.slice(1); // strip leading "/"
  const segments = pathname.split("/").filter(Boolean);
  const firstSegment = segments[0];

  // Not a single-segment path, or matches a reserved route — let Next.js handle it normally
  if (segments.length !== 1 || !firstSegment || RESERVED_SLUGS.includes(firstSegment.toLowerCase())) {
    return NextResponse.next();
  }

  const shortCode = firstSegment;

  if (!shortCode || RESERVED_SLUGS.includes(shortCode.toLowerCase())) {
    return NextResponse.next();
  }

  const [matched] = await db
    .select()
    .from(link)
    .where(eq(link.shortCode, shortCode))
    .limit(1);

  if (!matched || !matched.isActive) {
    return NextResponse.redirect(new URL("/not-found", req.url));
  }

  if (matched.expiresAt && matched.expiresAt < new Date()) {
    return NextResponse.redirect(new URL("/expired", req.url));
  }

  if (matched.password) {
    const token = req.cookies.get(`link_auth_${shortCode}`)?.value;
    const isAuthorized = token
      ? await verifyLinkToken(token, shortCode, matched.passwordUpdatedAt.getTime())
      : false;

    if (!isAuthorized) {
      return NextResponse.redirect(new URL(`/verify/${shortCode}`, req.url));
    }
  }

  // existing click-logging + redirect continues below unchanged

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  const ua = req.headers.get("user-agent");
  const { device, browser, os, isBot } = parseUserAgent(ua);
  const hashedIp = await hashIp(ip); // now awaited

  db.insert(click)
    .values({
      id: nanoid(),
      linkId: matched.id,
      ipAddress: hashedIp,
      country: req.headers.get("x-vercel-ip-country") ?? undefined,
      city: req.headers.get("x-vercel-ip-city") ?? undefined,
      referrer: req.headers.get("referer") ?? undefined,
      userAgent: ua ?? undefined,
      device,
      browser,
      os,
      isBot,
    })
    .catch((err) => console.error("Click logging failed:", err));

  return NextResponse.redirect(matched.originalUrl);
}