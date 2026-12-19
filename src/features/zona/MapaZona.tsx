"use client";

import { Circle, GoogleMap, Libraries, useLoadScript } from "@react-google-maps/api";
import { useRef } from "react";

// Las mismas opciones que el mapa de futbolines: el script de Google solo se puede cargar de una forma por página
const libraries: Libraries = ["marker"];
const MORADO = "#8E4EC6";

type Props = { centro: { lat: number; lng: number }; radioKm: number; titulo: string };

/** El círculo de la zona sobre el mapa, encuadrado para que se vea entero */
export function MapaZona({ centro, radioKm, titulo }: Props) {
  const { isLoaded } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_MAPS_API_KEY as string,
    id: "google-maps-script",
    libraries,
  });
  const mapa = useRef<google.maps.Map | null>(null);
  const encuadrar = (circulo: google.maps.Circle) => {
    const limites = circulo.getBounds();
    if (limites) mapa.current?.fitBounds(limites, 16);
  };

  return (
    <div role="img" aria-label={titulo} className="h-64 overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900 md:h-80">
      {isLoaded && (
        <GoogleMap
          mapContainerStyle={{ width: "100%", height: "100%" }}
          center={centro}
          zoom={10}
          onLoad={(m) => {
            mapa.current = m;
          }}
          options={{ disableDefaultUI: true, gestureHandling: "cooperative", colorScheme: "DARK" }}
        >
          {/* key: al cambiar centro o radio se vuelve a montar y encuadra de nuevo */}
          <Circle
            key={`${centro.lat},${centro.lng},${radioKm}`}
            center={centro}
            radius={radioKm * 1000}
            onLoad={encuadrar}
            options={{ strokeColor: MORADO, strokeWeight: 2, fillColor: MORADO, fillOpacity: 0.18, clickable: false }}
          />
        </GoogleMap>
      )}
    </div>
  );
}
