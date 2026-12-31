import type { Metadata } from "next";
import { SysSimulator } from "../_components/sys-simulator";

export const metadata: Metadata = { title: "Simulador de sistemas del auto" };

export default function SistemasPage() {
  return <SysSimulator />;
}
