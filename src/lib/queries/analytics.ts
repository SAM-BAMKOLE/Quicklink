import { db } from "@/db";
import { link, click } from "@/db/schema";
import { eq, and, gte, sql, desc } from "drizzle-orm";

export async function getLinkForUser(shortCode: string, userId: string) {
  const [row] = await db
    .select()
    .from(link)
    .where(and(eq(link.shortCode, shortCode), eq(link.userId, userId)))
    .limit(1);
  return row;
}

export async function getLinkSummary(linkId: string) {
  const [row] = await db
    .select({
      totalClicks: sql<number>`count(*)`.mapWith(Number),
      uniqueClicks: sql<number>`count(distinct ${click.ipAddress})`.mapWith(Number),
      botClicks: sql<number>`count(*) filter (where ${click.isBot} = true)`.mapWith(Number),
    })
    .from(click)
    .where(eq(click.linkId, linkId));
  return row;
}

export async function getClicksOverTime(linkId: string, days = 30) {
  const since = new Date();
  since.setDate(since.getDate() - days);

  return db
    .select({
      date: sql<string>`to_char(date_trunc('day', ${click.createdAt}), 'YYYY-MM-DD')`,
      count: sql<number>`count(*)`.mapWith(Number),
    })
    .from(click)
    .where(and(eq(click.linkId, linkId), eq(click.isBot, false), gte(click.createdAt, since)))
    .groupBy(sql`date_trunc('day', ${click.createdAt})`)
    .orderBy(sql`date_trunc('day', ${click.createdAt})`);
}

export async function getClicksByCountry(linkId: string) {
  return db
    .select({
      country: sql<string>`coalesce(${click.country}, 'Unknown')`,
      count: sql<number>`count(*)`.mapWith(Number),
    })
    .from(click)
    .where(and(eq(click.linkId, linkId), eq(click.isBot, false)))
    .groupBy(click.country)
    .orderBy(desc(sql`count(*)`))
    .limit(8);
}

export async function getClicksByDevice(linkId: string) {
  return db
    .select({
      device: sql<string>`coalesce(${click.device}, 'Unknown')`,
      count: sql<number>`count(*)`.mapWith(Number),
    })
    .from(click)
    .where(and(eq(click.linkId, linkId), eq(click.isBot, false)))
    .groupBy(click.device)
    .orderBy(desc(sql`count(*)`));
}

export async function getClicksByReferrer(linkId: string) {
  return db
    .select({
      referrer: sql<string>`coalesce(nullif(${click.referrer}, ''), 'Direct')`,
      count: sql<number>`count(*)`.mapWith(Number),
    })
    .from(click)
    .where(and(eq(click.linkId, linkId), eq(click.isBot, false)))
    .groupBy(click.referrer)
    .orderBy(desc(sql`count(*)`))
    .limit(8);
}