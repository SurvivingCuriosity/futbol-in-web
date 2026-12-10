import { Tooltip } from "@/src/shared/components/Tooltip";
import { useTranslations } from "next-intl";
import { Medal } from "../Medal";
import { Timer } from "lucide-react";

const CUTOFF = new Date("2025-05-17");

interface MedallaAntiguedadProps {
  createdAt?: Date | string;
  size?: number;
  showTooltip?: boolean;
  showLabel?: boolean;
}

export const MedallaAntiguedad = ({
  createdAt,
  size = 50,
  showTooltip = true,
  showLabel = true,
}: MedallaAntiguedadProps) => {
  const t = useTranslations("user.medallas");
  if (!createdAt || new Date(createdAt) >= CUTOFF) return null;

  const medal = <Medal icon={Timer} tier={5} shape="rosette" label={showLabel ? t("fundador") : ""} size={size} />;

  if (!showTooltip) return medal;

  const content = t("fundadorTooltip", { fecha: new Date(createdAt) });
  return (
    <Tooltip content={content} placement="bottom">
      {medal}
    </Tooltip>
  );
};
