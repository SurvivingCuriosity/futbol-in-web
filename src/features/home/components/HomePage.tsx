import { useAuth } from "@/src/features/auth/context/AuthContext";
import { useGetUltimosFutbolines } from "@/src/features/home/hooks/useLatestFutbolines";
import { useGetFullUser } from "@/src/features/user/detalle/hooks/useGetFullUser";
import { useRouter } from "@/src/i18n/navigation";
import { CarruselFutbolinesSkeleton } from "@/src/shared/components/Skeleton";
import { CELDA, REJILLA } from "@/src/shared/components/TarjetaFutbolin/rejilla";
import { TarjetaFutbolin } from "@/src/shared/components/TarjetaFutbolin/TarjetaFutbolin";
import { timeAgo } from "@/src/shared/utils/timeAgo";
import { useLocale, useTranslations } from "next-intl";
import { EntradaTorneos, InvitacionTorneos } from "@/src/features/torneos/components/TarjetaTorneos";
import { AvisoInvitaciones } from "@/src/features/equipos/InvitacionesEquipo";
import { AvisosTorneo } from "@/src/features/torneos/partido/AvisosTorneo";
import { RankingInicio } from "@/src/features/ranking/components/RankingInicio";
import { FutbolinesCercanos } from "./FutbolinesCercanos";
import { Aviso, Seccion } from "./Seccion";

/** Seis llenan la rejilla tanto a dos como a tres columnas */
const CUANTOS = 6;

export const HomePage = () => {
  const router = useRouter();
  const t = useTranslations("home");
  const locale = useLocale();
  const { user } = useAuth();
  const { ultimosFutbolines, isLoading } = useGetUltimosFutbolines(CUANTOS);
  // Se saluda por el nombre de pila, no por el nombre de usuario; quien no lo ha puesto, sin nombre
  const nombre = useGetFullUser(user?.id ?? "").data?.user.nombre?.trim().split(/\s+/)[0];

  return (
    // El contenido se mide contra este hueco, no contra la ventana: el menú lateral se pliega
    <div className="@container h-full overflow-y-auto">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 pb-10 pt-6 @3xl:gap-14 @3xl:px-10 @3xl:pt-12">
        <h1 className="text-balance text-3xl font-black leading-tight tracking-tight text-white @3xl:text-5xl">
          {nombre ? t("saludo", { nombre }) : t("saludoSinNombre")}
        </h1>

        {/* Lo que pide atención ahora mismo (un partido, una invitación, un torneo en juego); vacío no ocupa sitio */}
        <div className="flex flex-col gap-8 empty:hidden *:mb-0!">
          <AvisosTorneo />
          <AvisoInvitaciones />
          <EntradaTorneos />
        </div>

        {/* Primero lo que sirve para ir a jugar ya; lo nuevo, al final */}
        <FutbolinesCercanos cantidad={CUANTOS} />

        <InvitacionTorneos />
        <RankingInicio />

        <Seccion titulo={t("ultimos.titulo")}>
          {isLoading ? (
            <CarruselFutbolinesSkeleton />
          ) : ultimosFutbolines.length ? (
            <ul className={REJILLA}>
              {ultimosFutbolines.map((f) => (
                <li key={f.id} className={CELDA}>
                  <TarjetaFutbolin
                    futbolin={f}
                    onClick={() => router.push(`/app/bar/${f.id}`)}
                    pieEnLinea
                    bottomText={t("ultimos.agregadoHace", { tiempo: timeAgo(new Date(f.createdAt), locale, true) })}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <Aviso texto={t("ultimos.vacio")} />
          )}
        </Seccion>
      </div>
    </div>
  );
};
