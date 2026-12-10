import aCoruna from "./a-coruna.webp";
import barcelona from "./barcelona.webp";
import bilbao from "./bilbao.jpg";
import gijon from "./gijon.webp";
import granada from "./granada.webp";
import lugo from "./lugo.webp";
import madrid from "./madrid.webp";
import oviedo from "./oviedo.webp";
import salamanca from "./salamanca.jpg";
import sevilla from "./sevilla.webp";
import valencia from "./valencia.jpg";
import valladolid from "./valladolid.jpg";
import vigo from "./vigo.webp";
import zamora from "./zamora.jpg";

// La clave es el slug de la página (/ciudad/<slug>). Para añadir foto a otra ciudad: importa la imagen y añádela aquí,
// y guarda su versión para compartir (JPG 1200x630, <300 KB) en public/og/ciudades/<slug>.jpg.
export const fotosCiudades = {
  lugo,
  zamora,
  valladolid,
  valencia,
  salamanca,
  bizkaia: bilbao,
  barcelona,
  madrid,
  sevilla,
  "a-coruna": aCoruna,
  vigo,
  gijon,
  granada,
  oviedo,
};

export interface CreditoFoto {
  autor: string;
  autorUrl: string;
  fotoUrl: string;
}

const unsplash = (autor: string, usuario: string, foto: string): CreditoFoto => ({
  autor,
  autorUrl: `https://unsplash.com/es/@${usuario}?utm_source=futbolin.app&utm_medium=referral`,
  fotoUrl: `https://unsplash.com/es/fotos/${foto}?utm_source=futbolin.app&utm_medium=referral`,
});

// Atribución de las fotos de Unsplash, por slug. Se muestra en la cabecera de la ciudad.
export const creditosFotos: Record<string, CreditoFoto> = {
  sevilla: unsplash("Taisia Karaseva", "taisiat", "3purECWQ47I"),
  madrid: unsplash("Pietra Cruz", "bypietracruz", "khfuJKPofJU"),
  barcelona: unsplash("Jeffrey Eisen", "jeisen", "b1v7_djQNuk"),
  "a-coruna": unsplash("Noemí García Reimunde", "noegarciar_", "Q1EEhaIblDg"),
  vigo: unsplash("Jordi Vich Navarro", "jvich", "L0JppR3-uHY"),
  gijon: unsplash("Vitalii Kyktov", "i_am_vitality", "POIvu8vQkXc"),
  granada: unsplash("Jorge Fernández Salas", "jorgefdezsalas", "zXxkdiBgHvA"),
  oviedo: unsplash("David Vives", "davidvives", "Yu5nGupz2H8"),
};
