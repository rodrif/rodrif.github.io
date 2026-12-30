"use client";

import { FinalCase } from "./final-case";
import { diagnoses, checks, hasEvidence, manualData, missingEvidence, repair, story } from "../content-caso";
import { noArranca, recalienta, humea, noCarga } from "../content-fallas";

const CAPSTONE_CLOSING = "La forma más corta de demostrarlo lleva 20 minutos: medir la compresión y repetirla con aceite.";

export function CapstoneCase() {
  return <FinalCase slug="caso-final" data={{ story, manualData, checks, hasEvidence, missingEvidence, diagnoses, repair, closing: CAPSTONE_CLOSING }} />;
}

export function NoArrancaCase() {
  return <FinalCase slug="no-arranca" data={noArranca} />;
}

export function RecalientaCase() {
  return <FinalCase slug="recalienta" data={recalienta} />;
}

export function HumeaCase() {
  return <FinalCase slug="humea" data={humea} />;
}

export function NoCargaCase() {
  return <FinalCase slug="no-carga" data={noCarga} />;
}
