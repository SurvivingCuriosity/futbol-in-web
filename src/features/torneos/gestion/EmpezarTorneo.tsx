"use client";

import { useTranslations } from "next-intl";
import { DialogDescription, DialogHeader, DialogTitle } from "@/src/shared/components/ui/dialog";
import { useState } from "react";
import { ControlesGrupos } from "../components/ControlesGrupos";
import { ajustarGrupos, prever } from "../crear/formulario";
import { CategoriaDTO } from "../types";

/** Parejas por grupo que se proponen cuando no se decidió al crear el torneo */
const TAMANO_GRUPO = 4;

type Props = {
  categoria: CategoriaDTO;
  /** Parejas apuntadas: con las que se sortea */
  parejas: number;
  ocupado: boolean;
  fallo: string | null;
  onSortear: (cuerpo: { numGrupos?: number; pasan?: number | "todas" }) => void;
  onCancelar: () => void;
};

/**
 * Último paso antes de arrancar: con las parejas que hay de verdad, se decide
 * (o se confirma) el reparto en grupos y se ve qué sale antes de sortear.
 * Es el contenido de un diálogo: quien lo usa pone el `Dialog` alrededor.
 */
export function EmpezarTorneo({ categoria, parejas, ocupado, fallo, onSortear, onCancelar }: Props) {
  const t = useTranslations("torneos.gestion");
  const tc = useTranslations("torneos.crear");
  const conGrupos = categoria.formato === "grupos_eliminatoria";
  // Lo previsto al crear, recortado a lo que cabe con las parejas que al final vinieron
  const [grupos, setGrupos] = useState(() =>
    ajustarGrupos(parejas, {
      numGrupos: categoria.numGrupos ?? Math.max(1, Math.round(parejas / TAMANO_GRUPO)),
      pasan: categoria.pasan ?? 2,
    })
  );
  const p = prever({ formato: categoria.formato, pasan: grupos.pasan, tercerPuesto: categoria.tercerPuesto, eliminacion: categoria.eliminacion, repesca: categoria.repesca }, parejas, grupos.numGrupos);
  const cuadro = 2 ** Math.ceil(Math.log2(Math.max(p.cuadro, 2)));

  return (
    <>
      <DialogHeader>
        <DialogTitle>{t("empezarCon", { n: parejas })}</DialogTitle>
        <DialogDescription>{t("empezarAyuda")}</DialogDescription>
      </DialogHeader>

      {conGrupos && (
        <div>
          <ControlesGrupos parejas={parejas} {...grupos} onChange={setGrupos} />
        </div>
      )}

      <ul className="flex flex-col gap-1.5 rounded-2xl border border-accent/30 bg-accent/5 p-4 text-sm text-neutral-300">
        <li>
          {cuadro === p.cuadro ? t("cuadroExacto", { n: cuadro }) : t("cuadroExentas", { n: cuadro, exentas: cuadro - p.cuadro })}
        </li>
        <li className="font-semibold text-neutral-50">
          {p.grupos
            ? tc("resumenPartidosFases", { grupos: p.partidosGrupos, cuadro: p.partidosCuadro })
            : tc("resumenPartidos", { n: p.partidosCuadro })}
        </li>
      </ul>

      {fallo && <p role="alert" className="text-sm text-red-400">{fallo}</p>}
      <div className="flex gap-3">
        <button type="button" onClick={onCancelar} className="h-12 flex-1 cursor-pointer rounded-xl border border-neutral-700 font-semibold hover:bg-neutral-900">
          {t("cancelar")}
        </button>
        <button
          type="button"
          disabled={ocupado}
          onClick={() => onSortear(conGrupos ? grupos : {})}
          className="h-12 flex-2 cursor-pointer rounded-xl bg-accent font-semibold text-accent-foreground hover:bg-accent/90 disabled:opacity-60"
        >
          {ocupado ? t("sorteando") : t("sortear")}
        </button>
      </div>
    </>
  );
}
