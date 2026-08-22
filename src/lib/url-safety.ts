const ALLOWED_PROTOCOLS = ["http:", "https:"];

const PRIVATE_HOST_PATTERNS = [
  /^localhost$/i,
  /^127\./,
  /^0\.0\.0\.0$/,
  /^10\./,
  /^172\.(1[6-9]|2\d|3[01])\./,
  /^192\.168\./,
  /^169\.254\./, // link-local — includes cloud metadata endpoints (169.254.169.254)
  /^::1$/,
  /^\[?::1\]?$/,
  /^fc00:/i,
  /^fe80:/i,
];

export type UrlSafetyResult = { safe: boolean; reason?: string };

export function checkUrlStructure(rawUrl: string): UrlSafetyResult {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return { safe: false, reason: "Not a valid URL" };
  }

  if (!ALLOWED_PROTOCOLS.includes(parsed.protocol)) {
    return { safe: false, reason: "Only http and https URLs are allowed" };
  }

  const hostname = parsed.hostname;

  if (PRIVATE_HOST_PATTERNS.some((pattern) => pattern.test(hostname))) {
    return { safe: false, reason: "URLs pointing to private or internal addresses aren't allowed" };
  }

  const appDomain = process.env.NEXT_PUBLIC_APP_DOMAIN;
  if (appDomain && (hostname === appDomain || hostname.endsWith(`.${appDomain}`))) {
    return { safe: false, reason: "Can't shorten a link to this app itself" };
  }

  return { safe: true };
}

export async function checkSafeBrowsing(rawUrl: string): Promise<UrlSafetyResult> {
  const apiKey = process.env.GOOGLE_SAFE_BROWSING_API_KEY;
  if (!apiKey) return { safe: true }; // fail-open if not configured — see note below

  try {
    const res = await fetch(
      `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client: { clientId: "quicklink", clientVersion: "1.0.0" },
          threatInfo: {
            threatTypes: ["MALWARE", "SOCIAL_ENGINEERING", "UNWANTED_SOFTWARE", "POTENTIALLY_HARMFUL_APPLICATION"],
            platformTypes: ["ANY_PLATFORM"],
            threatEntryTypes: ["URL"],
            threatEntries: [{ url: rawUrl }],
          },
        }),
      },
    );

    if (!res.ok) {
      console.error("Safe Browsing check failed:", res.status);
      return { safe: true }; // fail-open on API error — don't block legitimate users over a Google outage
    }

    const data = await res.json();
    if (data.matches?.length > 0) {
      return { safe: false, reason: "This URL has been flagged as unsafe" };
    }

    return { safe: true };
  } catch (err) {
    console.error("Safe Browsing check error:", err);
    return { safe: true };
  }
}

export async function validateUrlSafety(rawUrl: string): Promise<UrlSafetyResult> {
  const structural = checkUrlStructure(rawUrl);
  if (!structural.safe) return structural;

  return checkSafeBrowsing(rawUrl);
}