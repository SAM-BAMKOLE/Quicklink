import Link from "next/link";
import { HeroShortenCard } from "@/components/marketing/hero-shorten-card";

const FEATURES = [
  {
    n: "01",
    title: "Pick your own code",
    body: "Claim a memorable short code, or let Quicklink assign one. Taken already? You'll get a close variant instead of a dead end.",
  },
  {
    n: "02",
    title: "See who's clicking",
    body: "Country, device, browser, and referrer for every click — with bot traffic filtered out, so the numbers reflect real visitors.",
  },
  {
    n: "03",
    title: "Lock a link",
    body: "Add a password to any link. Change it any time — old access is revoked automatically the moment you do.",
  },
  {
    n: "04",
    title: "Set an expiry",
    body: "Links can retire themselves. Set a date and Quicklink stops resolving it automatically, no manual cleanup.",
  },
  {
    n: "05",
    title: "Carry it anywhere",
    body: "Every link comes with a downloadable QR code — PNG for sharing, SVG for print.",
  },
  {
    n: "06",
    title: "Built to be safe",
    body: "Every destination is checked against known-malicious URL lists before a link goes live.",
  },
];

export default function HomePage() {
  return (
    <main className="bg-[var(--parchment)] text-[var(--charcoal)]">
      {/* Nav */}
      <nav className="flex items-center justify-between border-b border-[var(--kraft)] bg-[var(--ink)] px-6 py-4 text-[var(--parchment)]">
        <span className="font-display text-xl font-semibold tracking-tight">Quicklink</span>
        <div className="flex items-center gap-6 text-sm font-mono-label">
          <Link href="/sign-in" className="hover:text-[var(--kraft)]">Sign in</Link>
          <Link
            href="/sign-up"
            className="rounded-sm bg-[var(--stamp)] px-4 py-2 text-[var(--parchment)] hover:opacity-90"
          >
            Get started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="mx-auto grid max-w-6xl gap-12 px-6 py-20 md:grid-cols-2 md:items-center">
        <div>
          <p className="font-mono-label text-xs uppercase tracking-[0.2em] text-[var(--stamp)]">
            URL Shortener · Free
          </p>
          <h1 className="font-display mt-4 text-5xl font-semibold leading-[1.05] tracking-tight md:text-6xl">
            Every link, stamped,
            <br /> tracked, and shipped.
          </h1>
          <p className="mt-6 max-w-md font-body text-lg text-[var(--charcoal)]/80">
            Turn long URLs into short, trackable links — with real click analytics,
            password protection, and QR codes. No account required to start.
          </p>

          <div className="mt-10">
            <HeroShortenCard />
          </div>
        </div>

        <div className="flex justify-center md:justify-end">
          <div className="relative rotate-[-2deg] rounded-sm border border-[var(--kraft)] bg-white p-6 shadow-[6px_6px_0_var(--kraft)]">
            <p className="font-mono-label text-[11px] uppercase tracking-widest text-[var(--charcoal)]/50">
              Destination
            </p>
            <p className="mt-1 max-w-[220px] truncate font-mono-label text-sm">
              https://example.com/products/category/a-very-long-slug
            </p>
            <div className="mt-4 flex items-center justify-between border-t border-dashed border-[var(--kraft)] pt-4">
              <span className="font-mono-label text-xs text-[var(--charcoal)]/50">quicklink.app/…</span>
              <PostmarkStampInline />
            </div>
          </div>
        </div>
      </section>

      {/* Features — manifest style */}
      <section className="perforated bg-white">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <p className="font-mono-label text-xs uppercase tracking-[0.2em] text-[var(--stamp)]">
            What ships with every link
          </p>
          <div className="mt-8 grid gap-x-10 gap-y-10 md:grid-cols-2">
            {FEATURES.map((f) => (
              <div key={f.n} className="flex gap-5 border-t border-[var(--kraft)]/40 pt-5">
                <span className="font-mono-label text-sm text-[var(--stamp)]">{f.n}</span>
                <div>
                  <h3 className="font-display text-xl font-semibold">{f.title}</h3>
                  <p className="mt-2 text-sm text-[var(--charcoal)]/70">{f.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust stamps */}
      <section className="bg-[var(--ink)] py-16 text-[var(--parchment)]">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-center gap-12 px-6 text-center">
          {[
            ["Free", "No plans, no card, no catch"],
            ["Privacy-first", "IP addresses are hashed, never stored raw"],
            ["Yours", "Every link is editable and deletable, any time"],
          ].map(([title, sub]) => (
            <div key={title} className="max-w-[180px]">
              <p className="font-display text-2xl font-semibold">{title}</p>
              <p className="mt-1 font-mono-label text-xs text-[var(--parchment)]/60">{sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-3xl px-6 py-24 text-center">
        <h2 className="font-display text-4xl font-semibold">Ready to ship your first link?</h2>
        <p className="mt-4 text-[var(--charcoal)]/70">
          Create an account to track every click, or shorten a link anonymously above.
        </p>
        <Link
          href="/sign-up"
          className="mt-8 inline-block rounded-sm bg-[var(--stamp)] px-8 py-3 font-mono-label text-sm text-[var(--parchment)] hover:opacity-90"
        >
          Create free account
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--kraft)] bg-white px-6 py-10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <span className="font-display text-lg font-semibold">Quicklink</span>
          <p className="font-mono-label text-xs text-[var(--charcoal)]/50">
            Built with Next.js · Deployed on Vercel
          </p>
        </div>
      </footer>
    </main>
  );
}

function PostmarkStampInline() {
  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--stamp)] font-mono-label text-[9px] text-[var(--stamp)]">
      GO
    </div>
  );
}