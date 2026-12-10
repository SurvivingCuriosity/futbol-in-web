import { faMapLocationDot, faShare } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useLocale, useTranslations } from "next-intl";
import { getPathname } from "@/src/i18n/navigation";

export const BotoneraCompartir = ({
  googlePlaceId,
  idSpot,
}: {
  googlePlaceId: string;
  idSpot: string;
}) => {
  const t = useTranslations("futbolines.detalle");
  const locale = useLocale();

  const handleClickShare = async () => {
    if (typeof navigator === "undefined" || !navigator.share) {
      console.warn("Web Share API no disponible");
      return;
    }

    await navigator.share({
      title: "Futbolin",
      text: t("textoCompartirFutbolin"),
      url: `https://futbolin.app${getPathname({ href: `/app/bar/${idSpot}`, locale })}`,
    });
  };

  const handleClickAbrirEnMaps = () => {
    if (!googlePlaceId) return;

    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

    let url;
    if (isMobile) {
      url = `https://www.google.com/maps/search/?api=1&query=Google&query_place_id=${googlePlaceId}`;
    } else {
      url = `https://www.google.com/maps/place/?q=place_id:${googlePlaceId}`;
    }

    window.open(url, "_blank");
  };

  return (
    <div className="flex items-center gap-2 text-sm mt-auto">
      <button
        aria-label={t("compartir")}
        onClick={handleClickShare}
        className="cursor-pointer size-8 border border-neutral-400 text-neutral-400 w-fit p-1 aspect-square rounded-lg bg-neutral-900"
      >
        <FontAwesomeIcon icon={faShare} />
      </button>

      <button
        aria-label={t("abrirEnMapas")}
        onClick={handleClickAbrirEnMaps}
        className="cursor-pointer size-8 border border-neutral-400 text-neutral-400 w-fit p-1 aspect-square rounded-lg bg-neutral-900"
      >
        <FontAwesomeIcon icon={faMapLocationDot} />
      </button>
    </div>
  );
};
