import ChipPosicion from "@/src/shared/components/ChipPosicion";
import { faMapMarkerAlt } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { UserDTO } from "futbol-in-core/types";
import Image from "next/image";
import { useTranslations } from "next-intl";

export const MainInfo = ({
  user,
  imagen,
}: {
  user: UserDTO;
  imagen?: string;
}) => {
  const t = useTranslations("user.perfil");
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-4">
        {imagen ? (
          <Image
            src={imagen || "/default_user.svg"}
            className="size-22 rounded-full md:size-32 object-cover object-top bg-neutral-800"
            alt={t("imagenAlt")}
            width={100}
            height={100}
          />
        ) : (
          <Image
            src={"/default_user.svg"}
            className="size-22 rounded-full md:size-32 bg-neutral-800"
            alt={t("imagenAlt")}
            width={100}
            height={100}
          />
        )}
        <div className="space-y-1">
          <p translate="no" className="text-xl md:text-4xl font-bold text-primary">
            {user.name}
          </p>
          {user.nombre && (
            <p translate="no" className="text-sm md:text-lg text-neutral-500">{user.nombre}</p>
          )}
          {user.posicion && <ChipPosicion posicion={user.posicion} />}
        </div>
      </div>
      <div className="flex items-center justify-between">
        {user.ciudad && (
          <div className="flex items-center gap-1 text-neutral-500">
            <FontAwesomeIcon icon={faMapMarkerAlt} />
            <p className="text-sm md:text-lg text-neutral-500">
              {user.ciudad?.split(",")[1]}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
