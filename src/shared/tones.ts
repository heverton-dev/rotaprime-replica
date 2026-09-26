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
