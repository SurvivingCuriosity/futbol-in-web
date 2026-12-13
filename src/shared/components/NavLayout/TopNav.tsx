"use client";

import { Link } from "@/src/i18n/navigation";
import { SelectorIdioma } from "@/src/shared/components/SelectorIdioma";
import { CircleUser } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { AppLogo } from "./AppLogo";
import { AvisoTorneos, useAvisoTorneos } from "./AvisoTorneos";
import { HamburguerIcon } from "./HamburguerIcon";
import { HamburguerMenu } from "./HamburguerMenu";

const ENLACES = [
  { href: "/#caracteristicas", clave: "caracteristicas" },
  { href: "/#how-it-works", clave: "comoFunciona" },
  { href: "/#torneos", clave: "torneos" },
  { href: "/#cities", clave: "ciudades" },
  { href: "/#marcas", clave: "marcas" },
  { href: "/#descargar", clave: "descargar" },
] as const;

export const TopNav = () => {
  const t = useTranslations("common.nav");
  const [isOpen, setIsOpen] = useState(false);
  const aviso = useAvisoTorneos();

  const enlaces = ENLACES.map(({ href, clave }) => (
    <li key={href}>
      <Link href={href} className="relative text-neutral-300 whitespace-nowrap p-2 px-3 xl:px-5 rounded-xl hover:bg-neutral-900">
        {clave === "torneos" && (
          <span className="torneos absolute -top-2 right-0 rounded-full bg-accent px-1.5 text-[10px] font-bold uppercase leading-4 text-accent-foreground">
            {t("nuevo")}
          </span>
        )}
        {t(clave)}
      </Link>
    </li>
  ));

  return (
    <>
      <menu className="w-full z-2 sticky md:fixed top-0 bg-neutral-950">
        {aviso && <AvisoTorneos />}
        <div className="flex lg:hidden items-center h-16 mx-auto justify-between gap-8 max-w-7xl px-4">
          <AppLogo href="/" />
          <HamburguerIcon isOpen={isOpen} onClick={() => setIsOpen(!isOpen)} />
          <HamburguerMenu isOpen={isOpen} onClose={() => setIsOpen(false)}>
            <ul className="flex flex-col gap-4 items-center py-12">
              <li>
                {/* En el menú desplegable todo son palabras: aquí "Acceder" se queda en texto */}
                <Link href="/app/login" className="text-accent">
                  {t("acceder")}
                </Link>
              </li>
              {enlaces}
              <li>
                <SelectorIdioma className="mt-4" />
              </li>
            </ul>
          </HamburguerMenu>
        </div>

        <div className="hidden lg:flex items-center h-16 mx-auto justify-between gap-8 max-w-7xl px-4">
          <AppLogo href="/" />
          <div className="flex items-center gap-6">
            <ul className="items-center gap-2 lg:flex hidden">{enlaces}</ul>
            <SelectorIdioma />
            <Link
              href="/app/login"
              aria-label={t("acceder")}
              title={t("acceder")}
              className="flex size-11 items-center justify-center rounded-xl text-accent hover:bg-neutral-900"
            >
              <CircleUser aria-hidden="true" className="size-7" />
            </Link>
          </div>
        </div>
      </menu>
      {/* En pantallas anchas la barra es fija: el hueco del aviso evita que tape el contenido */}
      {aviso && <div aria-hidden="true" className="hidden md:block h-10" />}
    </>
  );
};
