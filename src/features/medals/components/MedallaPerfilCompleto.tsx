import { Tooltip } from "@/src/shared/components/Tooltip";
import { useTranslations } from "next-intl";
import { UserDTO } from "futbol-in-core/types";
import { UserCheck } from "lucide-react";
import { Medal } from "../Medal";

interface MedallaPerfilCompletoProps {
  user?: UserDTO;
  precomputed?: boolean;
  size?: number;
  showTooltip?: boolean;
  showLabel?: boolean;
}

export const MedallaPerfilCompleto = ({
  user,
  precomputed,
  size = 50,
  showTooltip = true,
  showLabel = true,
}: MedallaPerfilCompletoProps) => {
  const t = useTranslations("user.medallas");
  const isComplete =
    precomputed !== undefined
      ? precomputed
      : !!(user?.nombre && user?.ciudad && user?.posicion && user?.imagen);

  if (!isComplete) return null;

  const medal = (
    <Medal
      icon={UserCheck}
      tier="neutral"
      shape="rosette"
      label={showLabel ? t("perfilCompleto") : ""}
      size={size}
    />
  );

  if (!showTooltip) return medal;

  return (
    <Tooltip content={t("perfilCompletoTooltip")} placement="bottom">
      {medal}
    </Tooltip>
  );
};
