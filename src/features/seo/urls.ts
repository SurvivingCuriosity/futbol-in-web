import { routing, type Locale } from "@/src/i18n/routing";

export const BASE = "https://futbolin.app";
export const OG_LOCALE = { es: "es_ES", en: "en_GB" } as const;

// URL absoluta de una ruta sin prefijo ("/ciudad/madrid"; "/" = portada) en un idioma.
export const urlIdioma = (href: string, locale: Locale) =>
  BASE + (locale === routing.defaultLocale ? "" : `/${locale}`) + (href === "/" ? "" : href);

// hreflang de una ruta: los dos idiomas, y español como x-default.
export const idiomas = (href: string) => ({
  es: urlIdioma(href, "es"),
  en: urlIdioma(href, "en"),
  "x-default": urlIdioma(href, "es"),
});

// `alternates` de Metadata: canonical = idioma actual.
export const alternatesIdioma = (href: string, locale: Locale) => ({
  canonical: urlIdioma(href, locale),
  languages: idiomas(href),
});

// Las tarjetas /og/* no tienen idioma en la ruta: inglés con ?lang=en.
export const ogLang = (locale: Locale) => (locale === "en" ? "?lang=en" : "");
