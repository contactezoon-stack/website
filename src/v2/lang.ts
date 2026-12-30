import { cookies } from "next/headers";
import type { Lang } from "./data";

/** The visitor's language, chosen with the EN / عربي button. */
export async function getLang(): Promise<Lang> {
  return (await cookies()).get("NEXT_LOCALE")?.value === "en" ? "en" : "ar";
}
