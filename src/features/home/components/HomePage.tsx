import { TarjetaFutbolin } from "@/src/shared/components/TarjetaFutbolin/TarjetaFutbolin";
import { useGetUltimosFutbolines } from "@/src/features/home/hooks/useLatestFutbolines";
import { timeAgo } from "@/src/shared/utils/timeAgo";
import { useRouter } from "@/src/i18n/navigation";
import { CarruselFutbolinesSkeleton } from "@/src/shared/components/Skeleton";
import { EntradaTorneos } from "@/src/features/torneos/components/TarjetaTorneos";
import { AvisoInvitaciones } from "@/src/features/equipos/InvitacionesEquipo";
import { AvisosTorneo } from "@/src/features/torneos/partido/AvisosTorneo";
import { RankingInicio } from "@/src/features/ranking/components/RankingInicio";
import { FutbolinesCercanos } from "./FutbolinesCercanos";
import { useLocale, useTranslations } from "next-intl";

export const HomePage = () => {
  const router = useRouter();
  const t = useTranslations("home.ultimos");
  const locale = useLocale();

  const {
    ultimosFutbolines,
    isLoading: isLoadingUltimos,
  } = useGetUltimosFutbolines(5);

  return (
    <div className="p-3 md:p-6 max-w-4xl mx-auto">
      <AvisosTorneo />
      <AvisoInvitaciones />
      <EntradaTorneos />
      <div className="mb-4 md:mb-8 flex flex-col md:p-6 md:bg-neutral-900 md:rounded-2xl">
        <h2 className="text-primary text-2xl font-bold mb-2">
          {t("titulo")}
        </h2>
        {isLoadingUltimos ? (
          <CarruselFutbolinesSkeleton />
        ) : (
          <ul className="flex gap-2 items-center overflow-x-auto snap-x snap-mandatory pb-2">
            {ultimosFutbolines.map((f) => (
              <div
                key={f.id}
                className="shrink-0 w-11/12 md:w-4/12 snap-center"
              >
                <TarjetaFutbolin
                  futbolin={f}
                  onClick={() => router.push(`/app/bar/${f.id}`)}
                  bottomText={t("agregadoHace", { tiempo: timeAgo(new Date(f.createdAt), locale) })}
                />
              </div>
            ))}
          </ul>
        )}
      </div>

      <FutbolinesCercanos cantidad={5} />
      <RankingInicio />
    </div>
  );
};
