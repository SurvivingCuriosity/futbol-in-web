import { SpotDTO, UsuarioEnRanking } from "futbol-in-core/types";
import { CTA } from "./cta";
import { Features } from "./features";
import { Footer } from "./footer";
import { Hero } from "./hero";
import { HowItWorks } from "./how-it-works";
import { Ranking } from "./ranking";
import { TorneosSeccion } from "./torneos";
import { FutbolinesCities } from "./futbolines-cities";
import { FutbolinesMarcas } from "./futbolines-marcas";
import { EnlacesLocalidades } from "../../ciudades/components/EnlacesLocalidades";
import { buildLocalidades } from "../../ciudades/localidades";

export const LandingPage = ({
  spots,
  ranking,
  nUsuarios,
}: {
  spots: SpotDTO[];
  ranking: UsuarioEnRanking[];
  nUsuarios: number;
}) => {
  return (
    <main className="min-h-screen">
      <Hero spots={spots} users={nUsuarios}/>
      <TorneosSeccion />
      <Features />
      <HowItWorks />
      <FutbolinesCities />
      <EnlacesLocalidades localidades={buildLocalidades(spots)} />
      <FutbolinesMarcas />
      <CTA />
      <Ranking ranking={ranking} />
      <Footer />
    </main>
  );
};
