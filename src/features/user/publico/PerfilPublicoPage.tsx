import { FullUser } from "@/src/features/user/detalle/hooks/useGetFullUser";
import { MedallasUsuario } from "@/src/features/user/detalle/components/MedallasUsuario";
import { EstadoError } from "@/src/shared/components/EstadoError";
import { useTranslations } from "next-intl";
import { GoBackWrapper } from "@/src/shared/components/GoBackWrapper";
import { MainInfo } from "../detalle/components/MainInfo";
import { MisFutbolines } from "../detalle/components/MisFutbolines";

export const PerfilPublicoPage = ({ user }: { user: FullUser }) => {
  const t = useTranslations("user.errores");
  if (!user) return <EstadoError mensaje={t("jugadorNoExiste")} />;

  return (
    <GoBackWrapper>
      <div className="p-3 flex flex-col gap-2 h-full max-w-5xl mx-auto w-full">
        <MainInfo user={user.user} imagen={user.imagen || ""} />
        <MedallasUsuario createdAt={user.user.createdAt} user={user.user} futbolines={user.futbolines} />
        <MisFutbolines futbolines={user.futbolines} />
      </div>
    </GoBackWrapper>
  );
};
