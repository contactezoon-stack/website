import type { SiteApi } from "./bridge";
import type { SiteData } from "./data";

export function start(data: SiteData, api: SiteApi, words?: Record<string, string>): void;
