import type { Metadata } from "next";
import { Simulator } from "./_components/simulator";

export const metadata: Metadata = { title: "Simulador" };

export default function SimuladorPage() {
  return <Simulator />;
}
