
import { Localidad } from "../localidades";
import { EnlacesLocalidades } from "./EnlacesLocalidades";
import { Bar, SpotDTO } from "futbol-in-core/types";
import { CityHero } from "./city-hero";
import { MapaCiudad } from "./MapaCiudad";
import { BaresDestacados } from "./BaresDestacados";
import { FutbolinesCities } from "../../landing/components/futbolines-cities";
import { Footer } from "../../landing/components/footer";

export const LandingCiudadPage = ({ciudad, futbolines,bares,localidades}:{ciudad:Localidad, futbolines:SpotDTO[], bares:Bar[], localidades:Localidad[]}) => {

  return (
    <main className="min-h-screen">
      <CityHero city={ciudad} />
      <MapaCiudad ciudad={ciudad} futbolines={futbolines} />
      <BaresDestacados city={ciudad} bares={bares}/>
      <EnlacesLocalidades localidades={localidades} actual={ciudad} />
      <FutbolinesCities />
      <Footer />
    </main>
  );
};
