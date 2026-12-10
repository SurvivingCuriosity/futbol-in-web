"use client";
import { DistribucionFutbolin, TipoFutbolin } from "futbol-in-core/enum";
import { CustomSelect } from "futbol-in-ui";
import { useLocale, useTranslations } from "next-intl";
import { etiquetaEnum } from "@/src/i18n/enums";
import { memo } from "react";

export interface SelectorDistribucionProps {
  value: DistribucionFutbolin;
  onSelect: (selectedOption: DistribucionFutbolin) => void;
  disabled?: boolean;
  incluirOpcionTodos?: boolean;
}

const SelectorDistribucion = memo((props: SelectorDistribucionProps) => {
  const {
    value,
    onSelect,
    disabled = false,
    incluirOpcionTodos = false,
  } = props;

  const t = useTranslations("common.select");
  const locale = useLocale();

  const futbolinOptions = [
    { value: DistribucionFutbolin.F4, label: "F4" },
    { value: DistribucionFutbolin.F5, label: "F5" },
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
        onSelect(selectedOption.value as DistribucionFutbolin);
      }}
      options={options}
      placeholder={t("seleccionaOpcion")}
      noOptionsMessage={t("sinResultados")}
      loadingMessage={t("cargando")}
      disabled={disabled}
    />
  );
});

SelectorDistribucion.displayName = "SelectorDistribucion";

export default SelectorDistribucion;
