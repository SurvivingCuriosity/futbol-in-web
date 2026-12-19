"use client";

import {
  faAnglesLeft,
  faHome,
  faMap,
  faPlusCircle,
  faRankingStar,
  faRightFromBracket,
  faTrophy,
  faUser,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useAuth } from "@/src/features/auth/context/AuthContext";
import { useGetFullUser } from "@/src/features/user/detalle/hooks/useGetFullUser";
import { ConfirmarSalir } from "@/src/shared/components/ConfirmarSalir/ConfirmarSalir";
import { Link, usePathname } from "@/src/i18n/navigation";
import { cn } from "@/src/shared/utils/cn";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useState } from "react";

const navItems = [
  { href: "/app/home", clave: "inicio", icon: faHome },
  { href: "/app/mapa", clave: "mapa", icon: faMap },
  { href: "/app/agregar", clave: "agregar", icon: faPlusCircle },
  { href: "/app/torneos", clave: "torneos", icon: faTrophy },
  { href: "/app/ranking", clave: "ranking", icon: faRankingStar },
  { href: "/app/perfil", clave: "perfil", icon: faUser },
] as const;

/** La misma curva para todo lo que se mueve al plegar: arranca rápido y frena suave */
const CURVA = "md:duration-300 md:ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";

/** Fila del menú lateral: el icono ocupa siempre el mismo hueco, así no se mueve al plegar */
const fila = "md:h-12 md:w-full md:justify-start md:overflow-hidden md:rounded-full md:p-0 md:scale-100 md:transition-colors md:duration-200";
const hueco = "grid place-items-center md:size-12 md:shrink-0";
const foco = "outline-none focus-visible:ring-2 focus-visible:ring-primary";

/** El texto de una fila: al plegar se desvanece hacia el icono; al abrir espera a que haya sitio */
const Texto = ({ plegada, children }: { plegada: boolean; children: React.ReactNode }) => (
  <span
    className={cn(
      "hidden whitespace-nowrap pr-5 text-[15px] font-medium md:block md:transition-[opacity,translate]",
      CURVA,
      plegada ? "md:-translate-x-2 md:opacity-0" : "md:delay-75"
    )}
  >
    {children}
  </span>
);

/** Con el menú plegado, el nombre sale al lado al pasar el ratón o llegar con el teclado */
const Etiqueta = ({ plegada, children }: { plegada: boolean; children: React.ReactNode }) =>
  plegada && (
    <span
      aria-hidden
      className="pointer-events-none absolute left-full top-1/2 z-10 ml-3 hidden -translate-x-1 -translate-y-1/2 whitespace-nowrap rounded-lg bg-neutral-800 px-2.5 py-1.5 text-sm font-medium text-white opacity-0 shadow-lg ring-1 ring-white/10 transition-[opacity,translate] duration-150 group-has-focus-visible:translate-x-0 group-has-focus-visible:opacity-100 group-hover:translate-x-0 group-hover:opacity-100 md:block motion-reduce:transition-none"
    >
      {children}
    </span>
  );

/** El logo: entero con el menú abierto; plegado, las letras se recogen y queda el balón */
const Logo = ({ plegada }: { plegada: boolean }) => {
  const t = useTranslations("landing.nav");
  const letras = cn(
    "overflow-hidden transition-[max-width,opacity]",
    CURVA,
    plegada ? "max-w-0 opacity-0" : "max-w-24 opacity-100"
  );
  return (
    <Link
      href="/app/home"
      aria-label="Futbol-in"
      draggable={false}
      className={cn("hidden h-12 items-center justify-center rounded-full text-3xl font-extrabold leading-none text-white antialiased md:flex", foco)}
    >
      <span aria-hidden className={letras}>Futbol</span>
      <Image
        src="/futbolin-logo.svg"
        width={30}
        height={30}
        alt={t("logoAlt")}
        draggable={false}
        className={cn("shrink-0 transition-[scale,margin]", CURVA, plegada ? "scale-100" : "-mx-1 scale-[0.73]")}
        style={{ height: 30, width: 30 }}
      />
      <span aria-hidden className={letras}>in</span>
    </Link>
  );
};

type Props = {
  /** Solo afecta al menú lateral de pantallas anchas; en el móvil es la barra de abajo */
  plegada?: boolean;
  onPlegar?: () => void;
  /** Falso hasta el primer clic: al cargar la página el menú aparece ya en su sitio, sin moverse */
  animada?: boolean;
};

export const BottomNav = ({ plegada = false, onPlegar, animada = true }: Props) => {
  const pathname = usePathname();
  const t = useTranslations("common.bottomNav");
  const [saliendo, setSaliendo] = useState(false);
  const { user } = useAuth();
  const foto = useGetFullUser(user?.id ?? "").data?.imagen;

  const isActive = (href: string) => pathname?.startsWith(href);

  return (
    <nav
      aria-label={t("menu")}
      className={cn(
        "relative flex h-16 w-full items-center md:h-full md:flex-col md:items-stretch md:px-3 md:py-5 md:transition-[width]",
        CURVA,
        plegada ? "md:w-18" : "md:w-58",
        !animada && "md:transition-none! md:**:transition-none!"
      )}
    >
      <Logo plegada={plegada} />

      {/* En el móvil los iconos se reparten dejando el mismo hueco en los bordes: las esquinas curvas del teléfono no los cortan */}
      {/* Plegar y abrir, justo debajo del logo: una fila más, pero discreta */}
      {onPlegar && (
        <div className="group relative mt-3 hidden md:block">
          <button
            type="button"
            onClick={onPlegar}
            aria-expanded={!plegada}
            aria-label={t(plegada ? "abrir" : "plegar")}
            className={cn("flex items-center text-neutral-500 active:scale-[0.97] md:h-10 md:hover:bg-neutral-800/60 md:hover:text-white", fila, "md:h-10", foco)}
          >
            <span className={cn(hueco, "md:h-10")}>
              <FontAwesomeIcon icon={faAnglesLeft} className={cn("text-sm transition-transform", CURVA, plegada && "rotate-180")} />
            </span>
            <Texto plegada={plegada}><span className="text-sm">{t("plegar")}</span></Texto>
          </button>
          <Etiqueta plegada={plegada}>{t("abrir")}</Etiqueta>
        </div>
      )}

      <ul className="flex h-full w-full items-center justify-evenly md:mt-3 md:h-auto md:flex-1 md:flex-col md:items-stretch md:justify-start md:gap-1.5 md:px-0">
        {navItems.map((item) => {
          const activa = isActive(item.href);
          return (
            // En el móvil caben cinco: ranking se queda solo en pantallas anchas (y en inicio)
            <li key={item.href} className={cn("group relative", item.clave === "torneos" && "torneos", item.clave === "ranking" && "hidden md:block")}>
              <Link
                href={item.href}
                aria-label={t(item.clave)}
                aria-current={activa ? "page" : undefined}
                className={cn(
                  "flex origin-center items-center justify-center rounded-full p-2 transition-transform duration-300",
                  fila,
                  foco,
                  activa
                    ? "scale-120 text-primary md:bg-neutral-800"
                    : "text-white md:text-neutral-300 md:hover:bg-neutral-800/60 md:hover:text-white"
                )}
              >
                <span className={hueco}>
                  {item.clave === "perfil" && foto ? (
                    <Image src={foto} alt="" width={28} height={28} className={cn("size-7 rounded-full object-cover ring-2", activa ? "ring-primary" : "ring-transparent")} />
                  ) : (
                    <FontAwesomeIcon icon={item.icon} width={26} height={26} className="text-xl" />
                  )}
                </span>
                <Texto plegada={plegada}>{t(item.clave)}</Texto>
                {item.clave === "torneos" && (
                  // La marca de novedad solo cabe en el menú lateral; plegado se queda en un punto
                  <span className={cn("ml-auto mr-3 hidden rounded-full bg-accent px-1.5 text-[10px] font-bold uppercase leading-4 text-accent-foreground md:block md:transition-opacity", CURVA, plegada && "md:opacity-0")}>
                    {t("nuevo")}
                  </span>
                )}
              </Link>
              {item.clave === "torneos" && plegada && <span aria-hidden className="pointer-events-none absolute right-2.5 top-2.5 hidden size-2 rounded-full bg-accent md:block" />}
              <Etiqueta plegada={plegada}>{t(item.clave)}</Etiqueta>
            </li>
          );
        })}
      </ul>

      {/* Cerrar sesión, abajo del todo y apartado del resto. En el móvil sigue en el perfil. */}
      <div className="group relative hidden border-t border-neutral-800 pt-3 md:block">
        <button
          type="button"
          onClick={() => setSaliendo(true)}
          aria-label={t("salir")}
          className={cn("flex items-center text-neutral-400 md:hover:bg-red-500/10 md:hover:text-red-400", fila, foco)}
        >
          <span className={hueco}>
            <FontAwesomeIcon icon={faRightFromBracket} className="text-lg" />
          </span>
          <Texto plegada={plegada}>{t("salir")}</Texto>
        </button>
        <Etiqueta plegada={plegada}>{t("salir")}</Etiqueta>
      </div>
      {saliendo && <ConfirmarSalir onCerrar={() => setSaliendo(false)} />}
    </nav>
  );
};
