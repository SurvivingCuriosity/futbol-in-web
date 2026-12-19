"use client";

import { useAuth } from "@/src/features/auth/context/AuthContext";
import { Seccion } from "@/src/features/home/components/Seccion";
import { Link } from "@/src/i18n/navigation";
import { cn } from "@/src/shared/utils/cn";
import { UsuarioEnRanking } from "futbol-in-core/types";
import { ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { useGetRanking } from "../hooks/useRanking";

type Props = { usuarios: UsuarioEnRanking[]; miId?: string };

/** Cuántos puestos caben en inicio: dos columnas de cinco cuando hay sitio */
const PUESTOS = 10;

/** El ranking en pequeño para inicio: los diez primeros y, si no estoy entre ellos, mi puesto */
export function RankingResumen({ usuarios, miId }: Props) {
  const t = useTranslations("ranking");
  const yo = usuarios.find((u) => u.id === miId);
  const filas = [...usuarios.slice(0, PUESTOS), ...(yo && yo.posicion >= PUESTOS ? [yo] : [])];
  if (!filas.length) return null;

  return (
    <Seccion
      titulo={t("titulo")}
      enlace={
        <Link href="/app/ranking" className="flex shrink-0 items-center gap-1 rounded text-sm font-semibold text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-primary">
          {t("verCompleto")}
          <ChevronRight aria-hidden="true" className="size-4" />
        </Link>
      }
    >
      {/* Con sitio se lee por columnas: del 1 al 5 a la izquierda y del 6 al 10 a la derecha */}
      <ol className="grid gap-2 @3xl:grid-flow-col @3xl:grid-cols-2 @3xl:grid-rows-5 @3xl:gap-x-4">
        {filas.map((u) => (
          <li
            key={u.id}
            className={cn(
              "flex items-center gap-3 rounded-2xl border bg-neutral-950/60 px-4 py-2.5",
              u.id === miId ? "border-primary" : "border-neutral-800",
              // Mi puesto, si va aparte, debajo de las dos columnas y no en una tercera
              u.posicion >= PUESTOS && "@3xl:col-span-full @3xl:row-start-6"
            )}
          >
            <span className={cn("w-7 text-sm font-semibold tabular-nums", u.posicion < 3 ? "text-primary" : "text-neutral-500")}>{u.posicion + 1}</span>
            <Image
              src={u.imagen ? u.imagen : "/default_user.svg"}
              width={36}
              height={36}
              className="size-9 rounded-full bg-neutral-800 object-cover object-top"
              alt=""
            />
            <span translate="no" className="min-w-0 flex-1 truncate font-medium">{u.usuario}</span>
            <span className="text-lg font-bold tabular-nums text-white">{u.puntuacion}</span>
          </li>
        ))}
      </ol>
    </Seccion>
  );
}

export function RankingInicio() {
  const { user } = useAuth();
  const { data } = useGetRanking();
  return data ? <RankingResumen usuarios={data} miId={user?.id} /> : null;
}
