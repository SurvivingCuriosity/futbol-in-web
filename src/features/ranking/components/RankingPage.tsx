import { UsuarioEnRanking } from "futbol-in-core/types";
import TablaRankingUsuarios from "./TablaRankingUsuarios";
import TablaRankingUsuariosMovil from "./TablaRankingUsuariosMovil";
import TarjetaUsuarioTopRanking from "./TarjetaUsuarioTopRanking";
import { Link } from "@/src/i18n/navigation";
import { ChevronLeft } from "lucide-react";
import { useTranslations } from "next-intl";

export const RankingPage = ({ usuarios }: { usuarios: UsuarioEnRanking[] }) => {
  const t = useTranslations("ranking");
  const tc = useTranslations("common.acciones");
  return (
    <div className="w-full p-3 pt-0 max-w-4xl mx-auto">
      <div className="sticky top-0 z-10 flex items-center gap-1 bg-neutral-950 p-3">
        {/* En el móvil el ranking no está en la barra de abajo: se llega desde inicio y hay que poder volver */}
        <Link
          href="/app/home"
          aria-label={tc("volver")}
          className="-ml-2 flex size-11 items-center justify-center rounded-full text-white outline-none hover:bg-neutral-900 focus-visible:ring-2 focus-visible:ring-primary md:hidden"
        >
          <ChevronLeft aria-hidden="true" className="size-6" />
        </Link>
        <h1 className="text-3xl font-black text-primary">{t("titulo")}</h1>
      </div>
      <ul className="w-full mt-2 flex flex-col md:grid grid-cols-3 gap-2 mb-1">
        {usuarios.slice(0, 3).map((user) => (
          <div
            key={user.id}
          >
            <TarjetaUsuarioTopRanking usuario={user} />
          </div>
        ))}
      </ul>
      <span className="hidden md:block">
        <TablaRankingUsuarios users={usuarios.slice(3, usuarios.length)} />
      </span>

      <span className="block md:hidden">
        <TablaRankingUsuariosMovil users={usuarios.slice(3, usuarios.length)} />
      </span>
    </div>
  );
};
