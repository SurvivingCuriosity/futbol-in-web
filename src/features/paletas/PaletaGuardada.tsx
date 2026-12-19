"use client";

import { useEffect } from "react";
import { CLAVE_PALETA } from "./combinaciones";

/** Vuelve a poner en toda la web la combinación que se eligió en /paletas. Solo en desarrollo. */
export function PaletaGuardada() {
  useEffect(() => {
    const id = localStorage.getItem(CLAVE_PALETA);
    if (id) document.documentElement.dataset.paleta = id;
  }, []);
  return null;
}
