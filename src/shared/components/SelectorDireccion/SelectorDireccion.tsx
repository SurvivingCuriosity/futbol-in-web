"use client";
import { IMapItem } from "futbol-in-core/types";
import { CustomAsyncSelect } from "futbol-in-ui";
import { useTranslations } from "next-intl";
import { SingleValue } from "react-select";
import { getCoordinatesFromPlaceId } from "../SelectorBar/api";
import { fetchDirecciones } from "./api";

export interface OptionType {
  value: string;
  label: string;
}

export interface PlaceOption extends OptionType {
  data: google.maps.places.AutocompletePrediction;
}

export default function SelectorDireccion({
  onSelect,
  disabled,
  placeholder,
}: {
  onSelect: (
    val: Pick<
      IMapItem,
      "nombre" | "direccion" | "lat" | "lng" | "googlePlaceId"
    >
  ) => void;
  disabled?: boolean;
  placeholder?: string;
}) {
  const t = useTranslations("common.select");
  const handleSelect = async (place: SingleValue<PlaceOption>) => {
    if (!place) return;
    const coords = await getCoordinatesFromPlaceId(place.value);
    const selected: Pick<
      IMapItem,
      "nombre" | "direccion" | "lat" | "lng" | "googlePlaceId"
    > = {
      nombre: place.data.description || "Desconocido",
      direccion: place.data.description || "Desconocido",
      lat: coords.lat,
      lng: coords.lng,
      googlePlaceId: place.value || "Desconocido",
    };
    onSelect(selected);
  };

  return (
    <CustomAsyncSelect<PlaceOption>
      onSelect={handleSelect}
      loadOptions={fetchDirecciones}
      disabled={disabled}
      placeholder={placeholder ?? t("escribeParaBuscar")}
      noOptionsMessage={t("noHayResultados")}
      emptyInputMessage={t("escribeParaBuscar")}
      loadingMessage={t("cargando")}
    />
  );
}
