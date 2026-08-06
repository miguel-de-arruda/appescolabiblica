export type Urgencia = "baixa" | "media" | "alta";

export const coresUrgencia: Record<Urgencia, string> = {
  baixa: "#22c55e",
  media: "#facc15",
  alta: "#ef4444",
};

export const labelsUrgencia: Record<Urgencia, string> = {
  baixa: "Pouca urgência",
  media: "Urgente",
  alta: "Muito urgente",
};

export const urgenciaOpcoes: { key: Urgencia; label: string; cor: string }[] = [
  { key: "baixa", label: "Pouca urgência", cor: "#22c55e" },
  { key: "media", label: "Urgente", cor: "#facc15" },
  { key: "alta", label: "Muito urgente", cor: "#ef4444" },
];