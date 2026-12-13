"use client";

import { cn } from "@/src/shared/utils/cn";
import { useTranslations } from "next-intl";
import { ParejaDTO, PartidoDTO } from "../types";

type Props = {
  partido: PartidoDTO;
  parejas: Map<string, ParejaDTO>;
  /** Pareja de quien mira, para marcar sus partidos */
  miParejaId?: string | null;
  onClick?: () => void;
  className?: string;
};

/** Lo que se enseña como marcador: goles si es a un juego, juegos ganados si son varios */
const marcador = (partido: PartidoDTO, lado: "a" | "b") => {
  if (!partido.juegos.length) return "";
  if (partido.juegos.length === 1) return partido.juegos[0][lado];
  const otro = lado === "a" ? "b" : "a";
  return partido.juegos.filter((j) => j[lado] > j[otro]).length;
};

const ACTIVO = ["llamado", "en_juego"];

export function TarjetaPartido({ partido, parejas, miParejaId, onClick, className }: Props) {
  const t = useTranslations("torneos.partido");
  const mio = !!miParejaId && (partido.parejaA === miParejaId || partido.parejaB === miParejaId);
  const activo = ACTIVO.includes(partido.estado);
  const terminado = partido.estado === "finalizado";

  const fila = (id: string | null, lado: "a" | "b") => {
    const pareja = id ? parejas.get(id) : undefined;
    const pierde = terminado && partido.ganador !== id;
    return (
      <div
        className={cn(
          "flex h-[38px] items-center gap-2.5 px-3 text-sm",
          lado === "b" && "border-t border-neutral-800",
          (pierde || !pareja) && "text-neutral-400"
        )}
      >
        <span
          aria-hidden="true"
          className="size-2.5 shrink-0 rounded-full bg-neutral-700"
          style={pareja?.color ? { backgroundColor: pareja.color } : undefined}
        />
        <span className={cn("flex-1 truncate", terminado && !pierde && "font-semibold")}>
          {pareja?.nombre ?? t("porDecidir")}
          {id && id === miParejaId && <span className="text-neutral-400"> ({t("tu")})</span>}
        </span>
        <span className="font-bold tabular-nums">{marcador(partido, lado)}</span>
      </div>
    );
  };

  const Raiz = onClick ? "button" : "div";
  return (
    <Raiz
      {...(onClick && { onClick, type: "button" as const })}
      className={cn(
        "block w-full overflow-hidden rounded-xl border border-neutral-800 bg-neutral-900 text-left",
        (activo || mio) && "border-primary",
        onClick && "cursor-pointer hover:brightness-110",
        className
      )}
    >
      <div
        className={cn(
          "flex h-7 items-center justify-between px-3 text-xs font-semibold",
          activo ? "bg-primary text-neutral-950" : "bg-neutral-800/70 text-neutral-400"
        )}
      >
        <span>{t(partido.estado)}</span>
        {partido.mesa !== null && <span>{t("mesa", { mesa: partido.mesa })}</span>}
      </div>
      {fila(partido.parejaA, "a")}
      {fila(partido.parejaB, "b")}
    </Raiz>
  );
}
