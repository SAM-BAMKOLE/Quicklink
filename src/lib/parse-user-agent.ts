import { UAParser } from "ua-parser-js";

export function parseUserAgent(ua: string | null) {
  if (!ua) return { device: "unknown", browser: "unknown", os: "unknown", isBot: false };

  const parser = new UAParser(ua);
  const result = parser.getResult();

  // crude bot detection — good enough to filter link-preview crawlers
  // (Slackbot, Twitterbot, facebookexternalhit, etc.) out of your click counts
  const isBot = /bot|crawler|spider|slurp|facebookexternalhit|slackbot|twitterbot|whatsapp|telegrambot/i.test(ua);

  return {
    device: result.device.type ?? "desktop", // ua-parser-js omits `type` for desktop
    browser: result.browser.name ?? "unknown",
    os: result.os.name ?? "unknown",
    isBot,
  };
}