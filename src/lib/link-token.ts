const encoder = new TextEncoder();

async function getKey() {
  const secret = process.env.LINK_TOKEN_SECRET ?? "";
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

function toBase64Url(buf: ArrayBuffer) {
  const bytes = new Uint8Array(buf);
  let str = "";
  for (const b of bytes) str += String.fromCharCode(b);
  return btoa(str).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export async function createLinkToken(shortCode: string, passwordVersion: number, ttlSeconds = 3600) {
  const expires = Date.now() + ttlSeconds * 1000;
  const payload = `${shortCode}.${passwordVersion}.${expires}`;
  const key = await getKey();
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(payload));
  return `${payload}.${toBase64Url(sig)}`;
}

export async function verifyLinkToken(token: string, shortCode: string, passwordVersion: number) {
  const parts = token.split(".");
  if (parts.length !== 4) return false;
  const [code, versionStr, expiresStr, sig] = parts;

  if (code !== shortCode) return false;
  if (Number(versionStr) !== passwordVersion) return false; // invalidated by a password change
  if (!Number(expiresStr) || Date.now() > Number(expiresStr)) return false;

  const key = await getKey();
  const expectedSig = toBase64Url(
    await crypto.subtle.sign("HMAC", key, encoder.encode(`${code}.${versionStr}.${expiresStr}`)),
  );
  return expectedSig === sig;
}