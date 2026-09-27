/** Tons semânticos partilhados (mapeiam para tokens em src/styles.css). */
export type Tone = "muted" | "info" | "success" | "warning" | "destructive" | "primary";

export const toneText: Record<Tone, string> = {
  muted: "text-muted-foreground",
  info: "text-info",
  success: "text-success",
  warning: "text-warning-foreground dark:text-warning",
  destructive: "text-destructive",
  primary: "text-primary",
};

export const toneSoft: Record<Tone, string> = {
  muted: "bg-muted text-muted-foreground",
  info: "bg-info/12 text-info",
  success: "bg-success/12 text-success",
  warning: "bg-warning/18 text-warning-foreground dark:text-warning",
  destructive: "bg-destructive/12 text-destructive",
  primary: "bg-primary/12 text-primary",
};

/** Cores temáticas para elementos visuais gráficos (Leaflet / Canvas / SVG) alinhadas com DESIGN.md. */
export const MAP_COLORS = {
  polyline: "oklch(0.32 0.088 253)", // secondary
  estafeta: "oklch(0.22 0.02 255)",  // foreground
  pendente: "oklch(0.5 0.02 255)",   // muted-foreground
  em_curso: "oklch(0.52 0.12 253)",  // info
  concluida: "oklch(0.47 0.125 152)",// success
  insucesso: "oklch(0.56 0.225 27)", // destructive
  reversa: "oklch(0.73 0.165 65)",   // warning
} as const;

