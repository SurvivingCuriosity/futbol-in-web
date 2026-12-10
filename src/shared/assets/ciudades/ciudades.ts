import { StaticImageData } from "next/image";
import { fotosCiudades } from ".";

export interface Ciudad {
  name: string;
  image: StaticImageData;
}

// Tarjetas destacadas de la home. Enlazan a /ciudad/<slug del nombre>.
export const ciudades: Ciudad[] = [
  { name: "Madrid", image: fotosCiudades.madrid },
  { name: "Barcelona", image: fotosCiudades.barcelona },
  { name: "Sevilla", image: fotosCiudades.sevilla },
  { name: "Valencia", image: fotosCiudades.valencia },
  { name: "A Coruña", image: fotosCiudades["a-coruna"] },
  { name: "Salamanca", image: fotosCiudades.salamanca },
  { name: "Vigo", image: fotosCiudades.vigo },
  { name: "Gijón", image: fotosCiudades.gijon },
  { name: "Bizkaia", image: fotosCiudades.bizkaia },
  { name: "Valladolid", image: fotosCiudades.valladolid },
  { name: "Zamora", image: fotosCiudades.zamora },
  { name: "Lugo", image: fotosCiudades.lugo },
];
