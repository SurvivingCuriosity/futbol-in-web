import { TipoFutbolin } from "futbol-in-core/enum";
import { useMapaStore } from "../store/useMapaStore";
import { etiquetaEnum } from "@/src/i18n/enums";
import { useLocale, useTranslations } from "next-intl";

export const PanelFiltros = ({
  closeCallback,
}: {
  closeCallback?: () => void;
}) => {
  const t = useTranslations("mapa.filtros");
  const locale = useLocale();
  const filters = useMapaStore((s) => s.filters);
  const setFilters = useMapaStore((s) => s.setFilters);

  return (
    <div className="p-4">
      <div className="flex flex-col gap-3 mt-5">
        <div>
          <label className="block text-sm text-neutral-400 mb-1">{t("marca")}</label>
          <select
            value={filters.marca || ""}
            onChange={(e) => {
              setFilters({
                marca: (e.target.value as TipoFutbolin) || undefined,
              });
              closeCallback?.();
            }}
            className="bg-neutral-800 text-white border border-neutral-600 rounded-lg px-3 py-1.5 w-full"
          >
            <option value="">{t("todas")}</option>
            {
              // exclude opcion cualquiera
              Object.values(TipoFutbolin)
                .filter((tipo) => tipo !== TipoFutbolin.CUALQUIERA)
                .map((tipo) => (
                  <option key={tipo} value={tipo}>
                    {etiquetaEnum(tipo, locale)}
                  </option>
                ))
            }
          </select>
        </div>

      </div>
    </div>
  );
};
