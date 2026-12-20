"use client";

import { useAuth } from "@/src/features/auth/context/AuthContext";
import { Link } from "@/src/i18n/navigation";
import { Seccion } from "@/src/features/home/components/Seccion";
import { ChevronRight, Plus, Search, Trophy } from "lucide-react";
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
                  className={`relative flex h-full items-center gap-3 overflow-hidden rounded-2xl border border-accent bg-black outline-none transition-colors duration-200 hover:bg-accent/10 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent ${x.cartelUrl ? "pr-4" : "p-4"}`}
                >
                  {x.cartelUrl && (
                    <>
                      {/* Decorativos: el nombre ya dice qué torneo es. Uno tenue de fondo y otro pegado al borde, que se recorta por abajo */}
                      {/* eslint-disable-next-line @next/next/no-img-element -- dirección firmada y temporal del almacenamiento */}
                      <img src={x.cartelUrl} alt="" className="pointer-events-none absolute inset-0 size-full object-cover opacity-10" />
                      <span className="relative w-16 shrink-0 self-stretch">
                        {/* eslint-disable-next-line @next/next/no-img-element -- dirección firmada y temporal del almacenamiento */}
                        <img src={x.cartelUrl} alt="" className="absolute inset-0 size-full object-cover object-top" />
                      </span>
                    </>
                  )}
                  {!x.cartelUrl && <Trophy aria-hidden="true" className="size-7 shrink-0 text-accent" />}
                  <span className={`relative min-w-0 flex-1 ${x.cartelUrl ? "py-4" : ""}`}>
                    <span className="block truncate text-lg font-bold text-white">{x.nombre}</span>
                    {sitio && <span className="block truncate text-sm text-neutral-400">{sitio}</span>}
                    {x.eliminado && <span className="mt-1.5 inline-block rounded-full bg-red-500/15 px-2.5 py-0.5 text-xs font-semibold text-red-300">{t("eliminado")}</span>}
                  </span>
                  <ChevronRight aria-hidden="true" className="relative size-5 shrink-0 text-accent" />
                </Link>
              </li>
            );
          })}
        </ul>
      </Seccion>
    </div>
  );
}

const BOTON =
  "inline-flex h-12 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full px-6 text-[15px] font-semibold outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950 @xl:flex-none";

/** Para quien no está apuntado a ningún torneo abierto: una invitación a buscar uno cerca o a montar el suyo */
export function InvitaTorneos({ torneos }: { torneos: TorneoResumen[] }) {
  const t = useTranslations("torneos.invitacion");
  if (torneos.some((x) => x.apuntado && (x.estado === "inscripcion" || x.estado === "en_curso") && !x.abandonado)) return null;

  return (
    <section aria-labelledby="invita-torneos" className="torneos flex flex-col gap-5 rounded-3xl border border-accent bg-black p-5 @3xl:flex-row @3xl:items-center @3xl:justify-between @3xl:p-8">
      <div className="min-w-0">
        <h2 id="invita-torneos" className="text-xl font-bold text-accent @3xl:text-2xl">
          {t("titulo")}
        </h2>
        <p className="mt-1 max-w-prose text-neutral-400">{t("texto")}</p>
      </div>
      <div className="flex shrink-0 flex-wrap gap-3">
        <Link href="/app/torneos" className={`${BOTON} bg-accent text-accent-foreground hover:bg-accent/90`}>
          <Search aria-hidden="true" className="size-4" />
          {t("buscar")}
        </Link>
        <Link href="/app/torneos/crear" className={`${BOTON} border border-accent text-accent hover:bg-accent/10`}>
          <Plus aria-hidden="true" className="size-4" />
          {t("crear")}
        </Link>
      </div>
    </section>
  );
}

/** La tarjeta con sus datos; mientras cargan (o si fallan) no pinta nada, inicio no depende de torneos */
export function EntradaTorneos() {
  const { token } = useAuth();
  const { data: torneos } = useMisTorneos(token);
  return torneos ? <TarjetaTorneos torneos={torneos} /> : null;
}

/** La invitación con sus datos; sin saber aún a qué está apuntado no se enseña */
export function InvitacionTorneos() {
  const { token } = useAuth();
  const { data: torneos } = useMisTorneos(token);
  return torneos ? <InvitaTorneos torneos={torneos} /> : null;
}
