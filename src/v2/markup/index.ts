import type { Contact } from "../data";
import top from "./chrome-top";
import bottom from "./chrome-bottom";
import preloader from "./preloader";
import home from "./view-home";
import packages from "./view-packages";
import workers from "./view-workers";
import profile from "./view-profile";
import rental from "./view-rental";
import procedures from "./view-procedures";
import track from "./view-track";
import about from "./view-about";
import contactView from "./view-contact";
import offer from "./view-offer";
import privacy from "./view-privacy";
import terms from "./view-terms";

const VIEWS = { home, packages, workers, profile, rental, procedures, track, about, contact: contactView, offer, privacy, terms };
export type ViewKey = keyof typeof VIEWS;

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
const spaced = (value: string) => value.replace(/^(\d{3})(\d{3})(\d{4})$/, "$1 $2 $3");

/** The markup carries the office's launch details; swap in whatever the dashboard says now. */
function withContact(html: string, contact: Contact) {
  const swaps: Array<[string, string]> = [
    ["966532986666", contact.whatsapp],
    ["0532986666", contact.whatsappLocal],
    ["053 298 6666", spaced(contact.whatsappLocal)],
    ["0163637171", contact.phone],
    ["016 363 7171", spaced(contact.phone)],
    ["info@kafaa-recruitment.com", contact.email],
    ["4027836", contact.license],
    ["1131317540", contact.cr],
    ["https://twitter.com/kafaa_rec", contact.x],
    ["https://instagram.com/kafaa_rec", contact.instagram],
    ["https://tiktok.com/@kafaa_rec", contact.tiktok],
    ["https://snapchat.com/add/kafaa_rec", contact.snapchat],
    ["شارع زامل العبدالله السليم، عنيزة، منطقة القصيم", contact.address.replace(/،?\s*المملكة العربية السعودية\s*$/, "")],
  ];
  const table = new Map(swaps.filter(([, to]) => to).map(([from, to]) => [from, escapeHtml(to)]));
  const pattern = new RegExp([...table.keys()].map((key) => key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"), "g");
  // banners uploaded in the dashboard take the place of the stock photos
  const [living, , family] = contact.hero;
  if (living) html = html.replaceAll("/v2/img/hero.jpg", escapeHtml(living)).replaceAll("/v2/img/about.jpg", escapeHtml(living));
  if (family) html = html.replaceAll("/v2/img/home.jpg", escapeHtml(family));
  return html.replace(pattern, (match) => table.get(match) ?? match);
}

/** Current page in place; the rest wait in inert templates so moving between pages needs no reload. */
export function renderBody(active: ViewKey, contact: Contact, linked: boolean) {
  const keys = (Object.keys(VIEWS) as ViewKey[]).filter((key) => linked || key !== "rental");
  const views = keys.map((key) => {
    const on = key === active;
    const main = `<main class="view${on ? " on" : ""}" id="v-${key}">${VIEWS[key]}</main>`;
    return on ? main : `<template data-view="${key}">${main}</template>`;
  });
  const html = (active === "home" ? preloader : "") + top + views.join("") + bottom;
  // links marked data-saned need the office system; without it they are left out
  return withContact(linked ? html : html.replace(/<a [^>]*data-saned[\s\S]*?<\/a>/g, ""), contact);
}
