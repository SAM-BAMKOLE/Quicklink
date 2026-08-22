import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { getUserLinksWithStats } from "@/lib/queries/links";
import { CreateLinkForm } from "@/components/link/create-link-form";
import { LinksTable } from "@/components/links/links-table";

export default async function DashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  const links = await getUserLinksWithStats(session!.user.id);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Your links</h1>
        <p className="text-sm text-muted-foreground">
          {links.length} link{links.length !== 1 ? "s" : ""} total
        </p>
      </div>

      <CreateLinkForm />

      <LinksTable initialLinks={links} />
    </div>
  );
}