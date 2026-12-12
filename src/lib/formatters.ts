import type { AppLocale } from "@/i18n/routing";
import { localeDefaults } from "@/lib/design-tokens";

const localeMap: Record<AppLocale, string> = {
  en: "en-GB",
  el: "el-GR",
};

export function formatCurrency(
  amount: number,
  locale: AppLocale,
): string {
  return new Intl.NumberFormat(localeMap[locale], {
    style: "currency",
    currency: localeDefaults.currency,
    currencyDisplay: localeDefaults.currencyDisplay,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatTime(
  date: Date,
  locale: AppLocale,
): string {
  return new Intl.DateTimeFormat(localeMap[locale], {
    hour: "2-digit",
    minute: "2-digit",
    hour12: localeDefaults.hour12,
  }).format(date);
}

export function formatWeekdayShort(
  date: Date,
  locale: AppLocale,
): string {
  return new Intl.DateTimeFormat(localeMap[locale], {
    weekday: "short",
  }).format(date);
}