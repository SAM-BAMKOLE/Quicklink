"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function HeroShortenCard() {
  const [url, setUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    setResult(null);

    const res = await fetch("/api/links", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ originalUrl: url }),
    });

    const data = await res.json();
    setIsLoading(false);

    if (!res.ok) {
      toast.error(data.error?.formErrors?.[0] ?? "Couldn't shorten that link");
      return;
    }

    setResult(`${window.location.origin}/${data.link.shortCode}`);
    setUrl("");
  }

  function copy() {
    if (!result) return;
    navigator.clipboard.writeText(result);
    toast.success("Copied");
  }

  return (
    <form onSubmit={handleSubmit} className="flex max-w-md flex-col gap-3 sm:flex-row">
      <Input
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="Paste a long URL"
        required
        className="border-[var(--kraft)] bg-white"
      />
      <Button
        type="submit"
        disabled={isLoading}
        className="shrink-0 bg-[var(--stamp)] hover:bg-[var(--stamp)]/90"
      >
        {isLoading ? "Shortening..." : "Shorten"}
      </Button>

      {result && (
        <div className="mt-2 flex w-full items-center justify-between rounded-sm border border-dashed border-[var(--kraft)] bg-white px-3 py-2 font-mono-label text-sm sm:col-span-2">
          <span className="truncate">{result}</span>
          <button type="button" onClick={copy} className="ml-2 shrink-0 text-[var(--stamp)] underline">
            Copy
          </button>
        </div>
      )}
    </form>
  );
}