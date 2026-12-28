/** Who a WhatsApp link writes to and what it says; null when it isn't one, or has no number (a «share» link). */
export function whatsAppTarget(href: string): { number: string; message: string } | null {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return null;
  }
  const short = url.hostname === "wa.me";
  if (!short && url.hostname !== "api.whatsapp.com") return null;
  const number = (short ? url.pathname : (url.searchParams.get("phone") ?? "")).replace(/\D/g, "");
  return number ? { number, message: url.searchParams.get("text") ?? "" } : null;
}
