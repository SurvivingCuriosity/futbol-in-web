import {
  useModal
} from "@/src/shared/context/UIProvider/hooks/useUI";
import { SpotDTO } from "futbol-in-core/types";
import { Button } from "futbol-in-ui";
import { useLocale, useTranslations } from "next-intl";
import { etiquetaEnum } from "@/src/i18n/enums";
import { ReportarFutbolinForm } from "./ReportarFutbolinForm";

export const BotonReportar = ({ futbolin }: { futbolin: SpotDTO }) => {
  const t = useTranslations("futbolines.reportar");
  const locale = useLocale();
  const { openModal, closeModal } = useModal();

  const handleClickReportar = () => {
    openModal(
      <ReportarFutbolinForm futbolin={futbolin} onClose={closeModal} />,
      { title: t("titulo", { tipo: etiquetaEnum(futbolin.tipoFutbolin, locale) }) }
    );
  };

  return (
    <Button
      size="sm"
      label={t("reportar")}
      variant="danger-outline"
      onClick={handleClickReportar}
    />
  );
};
