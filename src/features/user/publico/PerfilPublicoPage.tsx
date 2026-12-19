import { PerfilLayout } from "@/src/features/user/detalle/components/PerfilLayout";
import { FullUser } from "@/src/features/user/detalle/hooks/useGetFullUser";
import { EstadoError } from "@/src/shared/components/EstadoError";
import { GoBackWrapper } from "@/src/shared/components/GoBackWrapper";
import { useTranslations } from "next-intl";

export const PerfilPublicoPage = ({ user }: { user: FullUser }) => {
  const t = useTranslations("user");
  if (!user) return <EstadoError mensaje={t("errores.jugadorNoExiste")} />;

  return (
    <GoBackWrapper>
      <PerfilLayout user={user} vacio={<p>{t("perfil.sinFutbolinesOtro")}</p>} />
    </GoBackWrapper>
  );
};
