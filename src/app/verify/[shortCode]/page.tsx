import { redirect, notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { link } from "@/db/schema";
import { VerifyForm } from "./verify-form";

export default async function VerifyPage({
  params,
}: {
  params: Promise<{ shortCode: string }>;
}) {
  const { shortCode } = await params;

  const [matched] = await db
    .select({ password: link.password, isActive: link.isActive })
    .from(link)
    .where(eq(link.shortCode, shortCode))
    .limit(1);

    console.log("verify lookup:", { shortCode, matched }); // temporary

  if (!matched || !matched.isActive) {
    notFound();
  }

  if (!matched.password) {
    // not password-protected — no reason to show a verify form at all
    redirect(`/${shortCode}`);
  }

  return <VerifyForm shortCode={shortCode} />;
}