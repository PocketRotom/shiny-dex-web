import React from "react";
import { PokemonType } from "@/lib/types";
import { TYPE_COLORS } from "@/lib/colors";

interface TypeBadgeProps {
  type: string | PokemonType;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function TypeBadge({ type, size = "md", className = "" }: TypeBadgeProps) {
  const normType = (type || "").toLowerCase() as PokemonType;
  const config = TYPE_COLORS[normType] || {
    bg: "bg-slate-600",
    text: "text-white",
    border: "border-slate-500",
  };

  const sizeClasses = {
    sm: "px-2 py-0.5 text-[10px] font-bold tracking-wider",
    md: "px-2.5 py-1 text-xs font-bold tracking-wider",
    lg: "px-3 py-1.5 text-sm font-bold tracking-wider",
  };

  return (
    <span
      className={`inline-flex items-center justify-center uppercase font-bold rounded-md border shadow-xs ${config.bg} ${config.text} ${config.border} ${sizeClasses[size]} ${className}`}
    >
      {type}
    </span>
  );
}
