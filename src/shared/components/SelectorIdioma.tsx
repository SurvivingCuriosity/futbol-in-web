"use client";

import { usePathname, useRouter } from "@/src/i18n/navigation";
import { routing } from "@/src/i18n/routing";
import { cn } from "@/src/shared/utils/cn";
import { useLocale, useTranslations } from "next-intl";

/** ES | EN. Cambia el idioma manteniendo la página; next-intl guarda la elección en la cookie. */
export const SelectorIdioma = ({ className }: { className?: string }) => {
  const t = useTranslations("common.idioma");
  const actual = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  return (
    <div role="group" aria-label={t("etiqueta")} className={cn("flex items-center gap-1 text-sm", className)}>
      {routing.locales.map((locale) => (
        <button
          key={locale}
          type="button"
          lang={locale}
          aria-label={t(locale)}
          aria-pressed={locale === actual}
          onClick={() => router.replace(pathname + window.location.search, { locale })}
          className={cn(
            "px-2 py-1 rounded-md uppercase cursor-pointer",
            locale === actual ? "bg-neutral-800 text-neutral-50" : "text-neutral-400 hover:text-neutral-50"
          )}
        >
          {locale}
        </button>
      ))}
    </div>
  );
};
