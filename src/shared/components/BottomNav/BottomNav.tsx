"use client";

import {
  faHome,
  faMap,
  faPlusCircle,
  faRankingStar,
  faTrophy,
  faUser,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Link } from "@/src/i18n/navigation";
import { usePathname } from "@/src/i18n/navigation";
import { useTranslations } from "next-intl";
import { useAuth } from "@/src/features/auth/context/AuthContext";
import { useVeTorneos } from "@/src/features/torneos/hooks/useTorneo";
import { AppLogo } from "../NavLayout/AppLogo";

const navItems = [
  { href: "/app/home", clave: "inicio", icon: faHome },
  { href: "/app/mapa", clave: "mapa", icon: faMap },
  { href: "/app/agregar", clave: "agregar", icon: faPlusCircle },
  { href: "/app/torneos", clave: "torneos", icon: faTrophy },
  { href: "/app/ranking", clave: "ranking", icon: faRankingStar },
  { href: "/app/perfil", clave: "perfil", icon: faUser },
] as const;

export const BottomNav = () => {
  const pathname = usePathname();
  const t = useTranslations("common.bottomNav");

  const { token } = useAuth();
  const veTorneos = useVeTorneos(token);
  // En el móvil caben cinco: con torneos a la vista, ranking se queda solo en pantallas anchas (y en inicio)
  const visibles = navItems.filter((item) => item.clave !== "torneos" || veTorneos);

  const isActive = (href: string) => {
    return pathname?.startsWith(href);
  };

  return (
    <nav
      className={`h-13 md:h-full w-full md:w-50 flex items-center transition-[width] duration-300`}
    >
      
      <ul className="flex justify-between md:justify-center items-center w-full h-full px-4 md:flex-col md:gap-3 relative">
        <div className="hidden md:block mb-auto absolute top-6">
          <AppLogo />
        </div>
        {visibles.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`${item.clave === "torneos" ? "torneos relative " : ""}${item.clave === "ranking" && veTorneos ? "hidden md:flex" : "flex"} p-2 md:p-3 md:px-4 md:hover:bg-neutral-800 items-center justify-center md:justify-between rounded-full ${
              isActive(item.href)
                ? "text-primary md:scale-100 md:bg-neutral-800 scale-120 border-primary"
                : "text-white scale-100 border-neutral-700"
            } transition-transform duration-300 origin-center md:border  md:w-40`}
            aria-label={t(item.clave)}
          >
            <FontAwesomeIcon
              icon={item.icon}
              width={26}
              height={26}
              className="text-xl"
            />
            {item.clave === "torneos" && (
              // La marca de novedad solo cabe en el menú lateral
              <span className="hidden md:block absolute -top-2 right-2 rounded-full bg-accent px-1.5 text-[10px] font-bold uppercase leading-4 text-accent-foreground">
                {t("nuevo")}
              </span>
            )}
            <p className={`hidden md:block`}>{t(item.clave)}</p>
          </Link>
        ))}
      </ul>
    </nav>
  );
};
