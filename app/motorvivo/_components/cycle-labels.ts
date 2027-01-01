export const CYCLE_LABELS = [
  { key: "bujia", text: "Bujía", side: "right" },
  { key: "arbol", text: "Árbol de levas", side: "left" },
  { key: "resorte", text: "Resorte de válvula", side: "left" },
  { key: "vadm", text: "Válvula de admisión", side: "left" },
  { key: "vesc", text: "Válvula de escape", side: "right" },
  { key: "conadm", text: "Conducto de admisión", side: "left" },
  { key: "conesc", text: "Conducto de escape", side: "right" },
  { key: "camara", text: "Cámara de combustión", side: "right" },
  { key: "segm", text: "Segmentos", side: "right" },
  { key: "piston", text: "Pistón", side: "right" },
  { key: "bulon", text: "Bulón", side: "right" },
  { key: "biela", text: "Biela", side: "right" },
  { key: "ciguenal", text: "Cigüeñal", side: "left" },
  { key: "cilindro", text: "Cilindro", side: "left" },
  { key: "carter", text: "Cárter", side: "left" },
  { key: "aceite", text: "Aceite", side: "right" },
] as const;

export type CycleLabelKey = (typeof CYCLE_LABELS)[number]["key"];
