"use client";

import { useTranslations } from "next-intl";
import { ajustarGrupos, maxGrupos, prever } from "../crear/formulario";
import { Aviso } from "./Aviso";
import { Contador } from "./Contador";

type Grupos = { numGrupos: number; pasan: number | "todas" };
type Props = Grupos & {
  /** Parejas a repartir: las previstas al crear, o las apuntadas al empezar */
  parejas: number;
  onChange: (grupos: Grupos) => void;
};

/**
 * En cuántos grupos se reparten las parejas y cuántas pasan de cada uno.
 * Se usa al crear el torneo (si el número de parejas está cerrado) y al empezarlo.
 */
export function ControlesGrupos({ parejas, numGrupos, pasan, onChange }: Props) {
  const t = useTranslations("torneos.crear");
  const { grupos } = prever({ formato: "grupos_eliminatoria", pasan, tercerPuesto: false }, parejas, numGrupos);
  const grande = grupos?.tamano ?? 1;
  const cambiar = (cambios: Partial<Grupos>) => onChange(ajustarGrupos(parejas, { numGrupos, pasan, ...cambios }));

  return (
    <>
      <Contador nombre={t("numGrupos")} valor={numGrupos} min={1} max={maxGrupos(parejas)} menos={t("menosGrupos")} mas={t("masGrupos")} onChange={(n) => cambiar({ numGrupos: n })} />
      {grupos && (
        <Aviso>
          {grupos.tamano === grupos.tamanoMin
            ? t("seHaran", { cuantos: grupos.cuantos, tamano: grupos.tamano })
            : t("seHaranDesiguales", {
                cuantos: grupos.cuantos,
                min: grupos.tamanoMin,
                max: grupos.tamano,
                nMin: grupos.cuantos - grupos.grandes,
                nMax: grupos.grandes,
              })}
        </Aviso>
      )}
      {/* El número y la casilla van juntos: llegar al tamaño del grupo es "todas", y `ajustarGrupos` lo convierte */}
      <Contador nombre={t("pasan")} valor={pasan === "todas" ? grande : pasan} min={1} max={grande} menos={t("menosPasan")} mas={t("masPasan")} onChange={(n) => cambiar({ pasan: n })} />
      {/* Pegada al contador de arriba: son el mismo ajuste */}
      <label className="-mt-2 flex min-h-11 cursor-pointer items-center gap-3">
        <input type="checkbox" className="size-5 accent-(--accent)" checked={pasan === "todas"} onChange={(e) => cambiar({ pasan: e.target.checked ? "todas" : grande - 1 })} />
        {t("pasanTodas")}
      </label>
      {pasan === "todas" && <Aviso>{t("pasanTodasTexto")}</Aviso>}
    </>
  );
}
