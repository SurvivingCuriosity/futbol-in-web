"use client";
import { TipoFutbolin } from "futbol-in-core/enum";
import { CustomSelect } from "futbol-in-ui";
import { useLocale, useTranslations } from "next-intl";
import { etiquetaEnum } from "@/src/i18n/enums";
import { memo } from "react";

export interface SelectorTipoFutbolinProps {
  value: TipoFutbolin;
  onSelect: (selectedOption: TipoFutbolin) => void;
  disabled?: boolean;
  incluirOpcionTodos?: boolean;
}

const SelectorTipoFutbolin = memo((props: SelectorTipoFutbolinProps) => {
  const {
    value,
    onSelect,
    disabled = false,
    incluirOpcionTodos = false,
  } = props;

  const t = useTranslations("common.select");
  const locale = useLocale();

  const futbolinOptions = [
    { value: TipoFutbolin.TSUNAMI, label: "Tsunami", imageUrl: '/logos/tsunami.png' },
    { value: TipoFutbolin.INFINITY, label: "Infinity", imageUrl: '/logos/infinity.png' },
    { value: TipoFutbolin.PRESAS_EVO, label: "Presas Evo", imageUrl: '/logos/presas_evo.png' },
    { value: TipoFutbolin.CORDOBA, label: "Cordoba", imageUrl: '/logos/cordoba_200x200.png' },
    { value: TipoFutbolin.MADERA, label: etiquetaEnum("De madera", locale), imageUrl: '/logos/madera.png' },
    { value: TipoFutbolin.REM, label: "Rem", imageUrl: '/logos/rem.webp' },
    { value: TipoFutbolin.TECNO, label: "Tecno", imageUrl: '/logos/tecno.png' },
    { value: TipoFutbolin.PRESAS, label: "Presas 2000", imageUrl: '/logos/presas.png' },
    { value: TipoFutbolin.DESCONOCIDO, label: etiquetaEnum("Desconocido", locale), imageUrl: '/logos/desconocido.png' },
  ];

  const options = incluirOpcionTodos
    ? [
        { value: TipoFutbolin.CUALQUIERA, label: etiquetaEnum("Cualquiera", locale) },
        ...futbolinOptions,
      ]
    : futbolinOptions;

  return (
    <CustomSelect
      value={options.find((o) => o.value === value)}
      onSelect={(selectedOption) => {
        onSelect(selectedOption.value as TipoFutbolin);
      }}
      options={options}
      placeholder={t("seleccionaOpcion")}
      noOptionsMessage={t("sinResultados")}
      loadingMessage={t("cargando")}
      disabled={disabled}
    />
  );
});

SelectorTipoFutbolin.displayName = "SelectorTipoFutbolin";

export default SelectorTipoFutbolin;
