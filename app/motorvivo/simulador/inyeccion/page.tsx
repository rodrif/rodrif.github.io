import type { Metadata } from "next";
import { FiSimulator } from "../_components/fi-simulator";

export const metadata: Metadata = { title: "Simulador de inyección" };

export default function InyeccionPage() {
  return <FiSimulator />;
}
