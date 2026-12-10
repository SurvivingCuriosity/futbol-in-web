import { SpotDTO } from "futbol-in-core/types";
import { MarcadorFutbolin } from "../components/MarcadorFutbolin";
import { TextosMarcador } from "../hooks/useTextosMarcador";

export function createMarkerElement(spot: SpotDTO, textos: TextosMarcador): HTMLElement {
  const hasIncidencia =
    spot.incidencias?.some((i) => !i.resuelto) ?? false;

  const el = MarcadorFutbolin.getHTML(spot.tipoFutbolin, hasIncidencia, spot.id, textos);
  el.setAttribute("role", "button");
  el.setAttribute("aria-label", spot.nombre);
  return el;
}
