import type { Metadata } from "next";
import DailyRace from "./race-game";

export const metadata: Metadata = {
  title: "Daily Race — Orden para la daily",
  description: "Elegí el orden de participación de tu daily con una carrera corta de autos.",
};

export default function DailyRacePage() {
  return <DailyRace />;
}
