import { db } from "@/db";
import { link, click } from "@/db/schema";
import { eq, sql, desc } from "drizzle-orm";

export async function getUserLinksWithStats(userId: string) {
  const rows = await db
    .select({
      id: link.id,
      shortCode: link.shortCode,
      originalUrl: link.originalUrl,
      hasPassword: sql<boolean>`(${link.password} is not null)`,
      title: link.title,
      isActive: link.isActive,
      expiresAt: link.expiresAt,
      createdAt: link.createdAt,
      totalClicks: sql<number>`count(${click.id})`.mapWith(Number),
      uniqueClicks: sql<number>`count(distinct ${click.ipAddress})`.mapWith(Number),
    })
    .from(link)
    .leftJoin(click, eq(click.linkId, link.id))
    .where(eq(link.userId, userId))
    .groupBy(link.id)
    .orderBy(desc(link.createdAt));

  return rows;
}