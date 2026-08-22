import { NextRequest, NextResponse } from "next/server";
import { eq, and } from "drizzle-orm";
import { headers } from "next/headers";

import { db } from "@/db";
import { link } from "@/db/schema";
import { auth } from "@/lib/auth";

async function getOwnedLink(shortCode: string, userId: string) {
  const [row] = await db
    .select()
    .from(link)
    .where(and(eq(link.shortCode, shortCode), eq(link.userId, userId)))
    .limit(1);
  return row;
}

import bcrypt from "bcryptjs";
import { updateLinkSchema } from "@/lib/validations/link";
import { validateUrlSafety } from "@/lib/url-safety";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ shortCode: string }> },
) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { shortCode } = await params;
  const existing = await getOwnedLink(shortCode, session.user.id);
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = await req.json();
  const parsed = updateLinkSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const data = parsed.data;

  const updates: Partial<typeof link.$inferInsert> = {};

  if (typeof data.isActive === "boolean") updates.isActive = data.isActive;
  if (data.originalUrl) updates.originalUrl = data.originalUrl;
  if (data.title !== undefined) updates.title = data.title || null;
  if (data.expiresAt !== undefined) updates.expiresAt = data.expiresAt ? new Date(data.expiresAt) : null;

  if (data.removePassword) {
  updates.password = null;
  updates.passwordUpdatedAt = new Date();
} else if (data.password) {
  updates.password = await bcrypt.hash(data.password, 10);
  updates.passwordUpdatedAt = new Date();
}

  if (data.originalUrl) {
    const safety = await validateUrlSafety(data.originalUrl);
    if (!safety.safe) {
      return NextResponse.json(
        { error: { formErrors: [safety.reason ?? "This URL isn't allowed"] } },
        { status: 400 },
      );
    }
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: { formErrors: ["No changes provided"] } }, { status: 400 });
  }

  const [updated] = await db
    .update(link)
    .set(updates)
    .where(eq(link.shortCode, shortCode))
    .returning();

  return NextResponse.json({ link: updated });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ shortCode: string }> },
) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { shortCode } = await params;
  const existing = await getOwnedLink(shortCode, session.user.id);
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await db.delete(link).where(eq(link.shortCode, shortCode));

  return NextResponse.json({ success: true });
}