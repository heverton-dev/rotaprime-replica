import React from "react";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  iconOnly?: boolean;
  size?: "sm" | "md" | "lg";
  /** "inverso" para superfícies sempre escuras (ex.: barra lateral grafite). */
  variant?: "padrao" | "inverso";
}

export function Logo({ className, iconOnly = false, size = "md", variant = "padrao" }: LogoProps) {
  const iconSizeClasses = {
    sm: "w-7 h-7 rounded-lg",
    md: "w-9 h-9 rounded-xl",
    lg: "w-11 h-11 rounded-2xl",
  }[size];

  const textSizeClasses = {
    sm: "text-sm",
    md: "text-base",
    lg: "text-lg",
  }[size];

  const inverso = variant === "inverso";

  return (
    <div className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      {/* Símbolo Oficial Prime Router */}
      <div
        className={cn(
          "relative flex items-center justify-center shrink-0 overflow-hidden shadow-sm shadow-primary/20",
          inverso && "ring-1 ring-white/10",
          iconSizeClasses,
        )}
      >
        <svg
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
        >
          {/* Fundo vermelho CTT */}
          <rect width="64" height="64" rx="16" fill="#D41A1D" />

          {/* Rota fantasma de velocidade */}
          <path
            d="M14 46 L26 22 L38 34 L50 16"
            stroke="rgba(255,255,255,0.3)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Rota principal conectada */}
          <path
            d="M16 44 L28 20 L40 32 L49 19"
            stroke="#FFFFFF"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Paragens / Waypoints */}
          <circle cx="16" cy="44" r="3.5" fill="#FFFFFF" />
          <circle cx="28" cy="20" r="3" fill="#FFFFFF" />
          <circle cx="40" cy="32" r="3" fill="#FFFFFF" />

          {/* Pin de entrega em grafite com ponto de precisão */}
          <path
            d="M49 14 C46.2 14 44 16.2 44 19 C44 22.8 49 28 49 28 C49 28 54 22.8 54 19 C54 16.2 51.8 14 49 14 Z"
            fill="#1D1D1F"
          />
          <circle cx="49" cy="18.5" r="1.8" fill="#FFFFFF" />
        </svg>
      </div>

      {/* Tipografia Oficial */}
      {!iconOnly && (
        <div className="flex flex-col leading-none">
          <span
            className={cn(
              "font-black tracking-tight",
              inverso ? "text-sidebar-foreground" : "text-foreground",
              textSizeClasses,
            )}
          >
            PRIME
            <span className={inverso ? "text-sidebar-primary-text" : "text-primary-text"}>
              ROUTER
            </span>
          </span>
          <span
            className={cn(
              "text-[10px] font-semibold tracking-wider uppercase mt-0.5",
              inverso ? "text-sidebar-muted-foreground" : "text-muted-foreground",
            )}
          >
            Gestão de Entregas
          </span>
        </div>
      )}
    </div>
  );
}
