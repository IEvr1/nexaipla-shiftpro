/** Design tokens mirrored in globals.css — use for non-CSS contexts (charts, meta). */
export const brand = {
  navy: "#163B65",
  blue: "#2563EB",
  teal: "#0D9488",
  slate: "#64748B",
  success: "#059669",
  warning: "#D97706",
  danger: "#DC2626",
} as const;

export const typography = {
  sans: "var(--font-sans)",
  greek: "var(--font-greek)",
} as const;

export const localeDefaults = {
  weekStartsOn: 1 as const,
  currency: "EUR",
  currencyDisplay: "symbol" as const,
  hour12: false,
} as const;