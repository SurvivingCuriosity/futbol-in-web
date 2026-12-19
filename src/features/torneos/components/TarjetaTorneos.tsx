"use client";

import { useAuth } from "@/src/features/auth/context/AuthContext";
import { Link } from "@/src/i18n/navigation";
import { Seccion } from "@/src/features/home/components/Seccion";
import { ChevronRight, Trophy } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMisTorneos } from "../hooks/useTorneo";
import { TorneoResumen } from "../types";

/**
 * Atajo desde inicio a los torneos que se están jugando: un título y, debajo, una tarjeta por
 * torneo en una fila que se desplaza de lado. Solo salen el día del torneo; para todo lo demás
 * está la pestaña.
 */
export function TarjetaTorneos({ torneos }: { torneos: TorneoResumen[] }) {
  const t = useTranslations("torneos");
  // Solo los que juega: los que organiza o arbitra los tiene en la pestaña de torneos
  const enJuego = torneos.filter((x) => x.estado === "en_curso" && !x.abandonado && x.apuntado);
  if (!enJuego.length) return null;

  return (
    <div className="torneos">
      <Seccion titulo={t("enCursoTitulo")}>
        {/* En estrecho la fila llega hasta los bordes de la pantalla */}
        <ul className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] @3xl:mx-0 @3xl:scroll-px-0 @3xl:px-0">
          {enJuego.map((x) => {
            const sitio = [x.spot?.nombre ?? x.lugar?.nombre, x.spot?.ciudad?.split(",")[0]].filter(Boolean).join(", ");
            return (
              <li key={x.id} className="w-[85%] shrink-0 snap-start @xl:w-80">
                <Link
                  href={`/app/torneos/${x.id}`}
                  className="flex h-full items-center gap-3 rounded-2xl border border-accent bg-black p-4 outline-none transition-colors duration-200 hover:bg-accent/10 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
                >
                  <Trophy aria-hidden="true" className="size-7 shrink-0 text-accent" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-lg font-bold text-white">{x.nombre}</span>
                    {sitio && <span className="block truncate text-sm text-neutral-400">{sitio}</span>}
                  </span>
                  <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-accent" />
                </Link>
              </li>
            );
          })}
        </ul>
      </Seccion>
    </div>
  );
}

/** La tarjeta con sus datos; mientras cargan (o si fallan) no pinta nada, inicio no depende de torneos */
export function EntradaTorneos() {
  const { token } = useAuth();
  const { data: torneos } = useMisTorneos(token);
  return torneos ? <TarjetaTorneos torneos={torneos} /> : null;
}
