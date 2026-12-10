"use client";

import { Link } from "@/src/i18n/navigation";
import { SelectorIdioma } from "@/src/shared/components/SelectorIdioma";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { AppLogo } from "./AppLogo";
import { HamburguerIcon } from "./HamburguerIcon";
import { HamburguerMenu } from "./HamburguerMenu";

const ENLACES = [
  { href: "/#caracteristicas", clave: "caracteristicas" },
  { href: "/#how-it-works", clave: "comoFunciona" },
  { href: "/#ranking", clave: "ranking" },
  { href: "/#cities", clave: "ciudades" },
  { href: "/#marcas", clave: "marcas" },
  { href: "/#descargar", clave: "descargar" },
] as const;

export const TopNav = () => {
  const t = useTranslations("common.nav");
  const [isOpen, setIsOpen] = useState(false);

  const enlaces = ENLACES.map(({ href, clave }) => (
    <li key={href}>
      <Link href={href} className="text-neutral-300 p-2 px-5 rounded-xl hover:bg-neutral-900">
        {t(clave)}
      </Link>
    </li>
  ));
  const acceder = (
    <Link href={"/app/login"} className="text-accent">
      {t("acceder")}
    </Link>
  );

  return (
    <menu className="w-full h-16 z-2 sticky md:fixed top-0 bg-neutral-950">
      <div className="flex lg:hidden items-center h-full mx-auto justify-between gap-8 max-w-7xl px-4">
        <AppLogo href="/" />
        <HamburguerIcon isOpen={isOpen} onClick={() => setIsOpen(!isOpen)} />
        <HamburguerMenu isOpen={isOpen} onClose={() => setIsOpen(false)}>
          <ul className="flex flex-col gap-2 items-center py-12">
            <li>{acceder}</li>
            {enlaces}
            <li>
              <SelectorIdioma className="mt-4" />
            </li>
          </ul>
        </HamburguerMenu>
      </div>

      <div className="hidden lg:flex items-center h-full mx-auto justify-between gap-8 max-w-7xl px-4">
        <AppLogo href="/" />
        <div className="flex items-center gap-8">
          <ul className="items-center gap-2 lg:flex hidden">{enlaces}</ul>
          <SelectorIdioma />
          {acceder}
        </div>
      </div>
    </menu>
  );
};
