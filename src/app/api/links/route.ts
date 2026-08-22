import { NextRequest, NextResponse } from "next/server";
import { customAlphabet, nanoid } from "nanoid";
import { headers } from "next/headers";
import bcrypt from "bcryptjs"

import { db } from "@/db";
import { link } from "@/db/schema";
import { auth } from "@/lib/auth";
import { createLinkSchema } from "@/lib/validations/link";
import { anonymousLinkLimiter, authedLinkLimiter } from "@/lib/rate-limit";
import { validateUrlSafety } from "@/lib/url-safety";

const alphabet = "23456789abcdefghjkmnpqrstuvwxyz";
const randomCode = customAlphabet(alphabet, 7);
const randomSuffix = customAlphabet(alphabet, 4);


const UNIQUE_VIOLATION = "23505";

async function tryInsert(values: Omit<typeof link.$inferInsert, "id">) {
  try {
    const [created] = await db
      .insert(link)
      .values({ id: nanoid(), ...values })
      .returning();
    return { created, error: null as null | "conflict" | "unknown" };
  } catch (err: unknown) {
    const code = (err as { cause?: { code?: string } })?.cause?.code;
    if (code === UNIQUE_VIOLATION) return { created: null, error: "conflict" as const };
    console.error("Link insert failed:", err);
    return { created: null, error: "unknown" as const };
  }
}

export async function POST(req: NextRequest) {
  const session = await auth.api.getSession({ headers: await headers() });
  const userId = session?.user?.id ?? null;

  // Rate limit BEFORE touching the DB or even parsing the body — cheapest possible rejection
  const identifier = userId ?? req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  const limiter = userId ? authedLinkLimiter : anonymousLinkLimiter;
  const { success, limit, remaining, reset } = await limiter.limit(identifier);

  if (!success) {
    return NextResponse.json(
      { error: { formErrors: ["Too many links created — try again shortly"] } },
      {
        status: 429,
        headers: {
          "X-RateLimit-Limit": limit.toString(),
          "X-RateLimit-Remaining": remaining.toString(),
          "X-RateLimit-Reset": reset.toString(),
        },
      },
    );
  }

  const body = await req.json();
  const parsed = createLinkSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  
  const { originalUrl, shortCode: preferred, title, password, expiresAt } = parsed.data;
  const hashedPassword = password ? await bcrypt.hash(password, 10) : null;
  const baseValues = {
    originalUrl,
    userId,
    title: title || null,
    password: hashedPassword,
    passwordUpdatedAt: new Date(),
    expiresAt: expiresAt ? new Date(expiresAt) : null,
  };

  const safety = await validateUrlSafety(originalUrl);
  if (!safety.safe) {
    return NextResponse.json(
      { error: { formErrors: [safety.reason ?? "This URL isn't allowed"] } },
      { status: 400 },
    );
  }

  if (preferred) {
    const attempt = await tryInsert({ ...baseValues, shortCode: preferred });
    if (attempt.created) {
      return NextResponse.json({ link: attempt.created, wasModified: false }, { status: 201 });
    }
    if (attempt.error === "unknown") {
      return NextResponse.json({ error: { formErrors: ["Something went wrong"] } }, { status: 500 });
    }
  }

  if (expiresAt && new Date(expiresAt) <= new Date()) {
    return NextResponse.json(
      { error: { formErrors: ["Expiry must be in the future"] } },
      { status: 400 },
    );
  }

  const MAX_ATTEMPTS = 5;
  for (let i = 0; i < MAX_ATTEMPTS; i++) {
    const candidate = preferred ? `${preferred}-${randomSuffix()}` : randomCode();
    const attempt = await tryInsert({ ...baseValues, shortCode: candidate });

    if (attempt.created) {
      return NextResponse.json({ link: attempt.created, wasModified: !!preferred }, { status: 201 });
    }
    if (attempt.error === "unknown") {
      return NextResponse.json({ error: { formErrors: ["Something went wrong"] } }, { status: 500 });
    }
  }

  return NextResponse.json(
    { error: { formErrors: ["Couldn't generate a unique code — try again"] } },
    { status: 409 },
  );
}