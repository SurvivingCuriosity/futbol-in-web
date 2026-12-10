import { defineRouting } from "next-intl/routing";

// Español sin prefijo (las URLs ya indexadas no se mueven); inglés en /en.
export const routing = defineRouting({
  locales: ["es", "en"],
  defaultLocale: "es",
  localePrefix: "as-needed",
  localeCookie: { maxAge: 60 * 60 * 24 * 365 },
});

export type Locale = (typeof routing.locales)[number];
