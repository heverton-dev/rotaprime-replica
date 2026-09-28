import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useContextoMovel } from "./contextoMovel";

/** Campo de pesquisa padrão com limpeza rápida. */
export function SearchInput({
  valor,
  onChange,
  placeholder = "Pesquisar…",
  className,
  id,
}: {
  valor: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
  id?: string;
}) {
  const movel = useContextoMovel();
  return (
    <div className={cn("relative w-full sm:w-auto sm:flex-1 sm:min-w-[200px] sm:max-w-xs", className)}>
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        id={id}
        type="search"
        value={valor}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={cn("h-9 pr-8 pl-9 text-xs sm:text-sm bg-card", movel && "h-11 text-base")}
        aria-label={placeholder}
      />
      {valor ? (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Limpar pesquisa"
          className={cn(
            "absolute top-1/2 right-2 flex -translate-y-1/2 items-center justify-center rounded text-muted-foreground hover:bg-accent hover:text-foreground",
            movel ? "size-8" : "size-6",
          )}
        >
          <X className="size-3.5" />
        </button>
      ) : null}
    </div>
  );
}
