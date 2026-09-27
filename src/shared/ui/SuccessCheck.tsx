import { cn } from "@/lib/utils";

/** Visto de sucesso desenhado (transitions.dev "success check"). */
export function SuccessCheck({
  tamanho = 56,
  className,
}: {
  tamanho?: number;
  className?: string;
}) {
  return (
    <span
      className={cn("t-success-check text-success", className)}
      data-state="in"
      role="img"
      aria-label="Concluído"
    >
      <svg
        width={tamanho}
        height={tamanho}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="10" opacity={0.18} />
        <path d="M7 12.5l3.2 3.2L17 9" />
      </svg>
    </span>
  );
}
