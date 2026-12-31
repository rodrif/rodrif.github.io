import type { Metadata } from "next";
import { CarSimulator } from "../_components/car-simulator";

export const metadata: Metadata = { title: "Simulador de red CAN" };

export default function AutoPage() {
  return <CarSimulator />;
}
