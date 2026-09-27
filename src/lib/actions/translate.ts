"use server";

import { translateText, TranslationParams } from "@/lib/translate";

/**
 * Server Action لترجمة النصوص مباشرة في مكونات السيرفر أو النماذج
 */
export async function translateAction(params: TranslationParams): Promise<string> {
  return await translateText(params);
}
