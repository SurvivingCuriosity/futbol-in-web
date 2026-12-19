"use client";

import { cn } from "@/src/shared/utils/cn";
import { Hourglass, Map, Trophy, User } from "lucide-react";
import { useSyncExternalStore } from "react";
import { CLAVE_PALETA, PALETAS } from "./combinaciones";

/** Trozos de la aplicación (en verde) y de torneos (en morado) con una combinación de colores */
function Muestra() {
  return (
    <div className="flex flex-col gap-4">
      {/* —— La aplicación: verde —— */}
      <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-4">
        <p className="text-2xl font-black text-primary">Futbol-in</p>
        <p className="mt-1 text-sm text-neutral-400">Encuentra futbolines cerca de ti</p>
        <div className="mt-3 flex gap-2">
          <span className="flex h-11 flex-1 items-center justify-center rounded-xl bg-accent font-semibold text-accent-foreground">Añadir futbolín</span>
          <span className="flex h-11 items-center rounded-xl border border-accent px-4 text-sm font-semibold text-accent">Ver mapa</span>
        </div>
        <ol className="mt-4 flex flex-col gap-2">
          {["ana_demo", "pablo_demo"].map((nombre, i) => (
            <li key={nombre} className="flex items-center gap-3 rounded-xl bg-neutral-900 px-3 py-2">
              <span className={cn("flex size-7 items-center justify-center rounded-full text-sm font-bold", i === 0 ? "bg-accent text-accent-foreground" : "bg-neutral-800 text-neutral-300")}>{i + 1}</span>
              <span className="flex-1 font-semibold">{nombre}</span>
              <span className="text-sm text-accent">{12 - i * 3} futbolines</span>
            </li>
          ))}
        </ol>
      </div>

      {/* —— Torneos: morado —— */}
      <div className="torneos rounded-2xl border border-neutral-800 bg-neutral-900/60 p-4">
        <div className="flex items-center gap-3">
          <p className="text-2xl font-black text-primary">Torneo del Bar Pepe</p>
          <span className="rounded-full bg-primary px-3 py-1 text-xs font-semibold text-neutral-950">En juego</span>
        </div>
        <div className="mt-3 flex gap-1 border-b border-neutral-800 text-sm">
          <span className="border-b-2 border-accent px-3 py-2 font-semibold text-accent">Cuadro</span>
          <span className="px-3 py-2 text-neutral-400">Partidos</span>
          <span className="px-3 py-2 text-neutral-400">Parejas</span>
        </div>
        <div className="mt-3 rounded-2xl border border-accent/40 bg-accent/10 p-4">
          <p className="text-sm font-semibold text-accent">Te toca jugar</p>
          <p className="mt-1 text-3xl font-black">Mesa 2</p>
          <p className="text-neutral-300">Contra Los Zurdos · a 7 goles</p>
          <span className="mt-3 flex h-11 items-center justify-center rounded-xl bg-accent font-semibold text-accent-foreground">Meter resultado</span>
        </div>
        <div className="mt-3 overflow-hidden rounded-xl border border-neutral-800 text-sm">
          <p className="flex justify-between border-l-4 border-accent bg-accent/10 px-3 py-2 font-semibold"><span>Tiki Taka</span><span className="text-accent">7</span></p>
          <p className="flex justify-between border-l-4 border-transparent px-3 py-2 text-neutral-400"><span>Los Demo</span><span>3</span></p>
        </div>
        <p className="mt-3 flex items-center gap-2 text-sm text-neutral-400"><Hourglass aria-hidden="true" className="size-4 text-accent" />Esperando a que termine la otra semifinal</p>
      </div>

      {/* —— Los dos juntos: la barra de la aplicación con la entrada a torneos —— */}
      <div className="flex items-center justify-around rounded-2xl border border-neutral-800 bg-neutral-900 px-2 py-3 text-xs">
        <span className="flex flex-col items-center gap-1 text-accent"><Map aria-hidden="true" className="size-6" />Mapa</span>
        <span className="torneos relative flex flex-col items-center gap-1 text-neutral-400">
          <Trophy aria-hidden="true" className="size-6" />
          Torneos
          <span className="absolute -top-2 left-1/2 ml-2 rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-bold text-accent-foreground">Nuevo</span>
        </span>
        <span className="flex flex-col items-center gap-1 text-neutral-400"><User aria-hidden="true" className="size-6" />Perfil</span>
      </div>
    </div>
  );
}

const Color = ({ nombre, valor }: { nombre: string; valor: string }) => (
  <span className="flex items-center gap-2 text-sm">
    <span aria-hidden="true" className="size-6 rounded-full border border-white/20" style={{ backgroundColor: valor }} />
    <span className="text-neutral-300">{nombre}</span>
    <code className="text-neutral-400">{valor}</code>
  </span>
);

const CAMBIO = "paleta-cambiada";

/** Comparación de las combinaciones de verde y morado para la v2, con opción de probar una en toda la web */
export function Paletas() {
  // La guardada en este navegador; el servidor no sabe cuál hay puesta
  const puesta = useSyncExternalStore(
    (avisar) => {
      window.addEventListener(CAMBIO, avisar);
      return () => window.removeEventListener(CAMBIO, avisar);
    },
    () => localStorage.getItem(CLAVE_PALETA),
    () => null
  );

  const poner = (id: string | null) => {
    if (id) {
      localStorage.setItem(CLAVE_PALETA, id);
      document.documentElement.dataset.paleta = id;
    } else {
      localStorage.removeItem(CLAVE_PALETA);
      delete document.documentElement.dataset.paleta;
    }
    window.dispatchEvent(new Event(CAMBIO));
  };

  return (
    <main className="mx-auto max-w-[110rem] px-4 pt-28 pb-16">
      <h1 className="text-3xl font-black">Verde y morado para la v2</h1>
      <p className="mt-2 max-w-3xl text-neutral-300">
        Seis combinaciones con las mismas piezas: arriba la aplicación (verde), en medio torneos (morado) y abajo los dos juntos. Con
        «Probar en toda la web» la combinación se queda puesta en este navegador para recorrer la web con ella.
      </p>
      {puesta && (
        <button type="button" onClick={() => poner(null)} className="mt-4 h-11 cursor-pointer rounded-xl border border-neutral-700 px-4 font-semibold hover:bg-neutral-900">
          Quitar la combinación de prueba
        </button>
      )}

      <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-6">
        {PALETAS.map((p) => (
          <section key={p.id} data-paleta={p.id} aria-labelledby={`paleta-${p.id}`} className="flex flex-col gap-4 rounded-3xl border border-neutral-800 bg-neutral-950 p-4">
            <div>
              <h2 id={`paleta-${p.id}`} className="text-lg font-bold">{p.id}. {p.nombre}</h2>
              <p className="mt-1 min-h-10 text-sm text-neutral-400">{p.nota}</p>
              <div className="mt-2 flex flex-col gap-1">
                <Color nombre="Verde" valor={p.verde} />
                <Color nombre="Morado" valor={p.morado} />
              </div>
            </div>
            <Muestra />
            <button
              type="button"
              aria-pressed={puesta === p.id}
              onClick={() => poner(p.id)}
              className={cn("mt-auto h-11 cursor-pointer rounded-xl font-semibold", puesta === p.id ? "bg-neutral-50 text-neutral-950" : "border border-neutral-700 hover:bg-neutral-900")}
            >
              {puesta === p.id ? "Puesta en toda la web" : "Probar en toda la web"}
            </button>
          </section>
        ))}
      </div>
    </main>
  );
}
