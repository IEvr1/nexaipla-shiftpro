import en from "./messages/en.json";
import el from "./messages/el.json";

export type OrgLocale = "en" | "el";

type SchedulingMessages = typeof en.scheduling;

const catalogs = { en, el } as const;

export function getSchedulingMessages(locale: OrgLocale): SchedulingMessages {
  return catalogs[locale]?.scheduling ?? en.scheduling;
}

export function resolveOrgLocale(input: string | null | undefined): OrgLocale {
  return input === "el" ? "el" : "en";
}