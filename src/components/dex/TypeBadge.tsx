import React from "react";
import { PokemonType } from "@/lib/types";
import { TYPE_COLORS } from "@/lib/colors";

interface TypeBadgeProps {
  type: string | PokemonType;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function TypeBadge({ type, size = "md", className = "" }: TypeBadgeProps) {
  const normType = type.toLowerCase() as PokemonType;
  const config = TYPE_COLORS[normType] || {
    bg: "bg-slate-500",
    text: "text-white",
    border: "border-slate-600",
  };

  const sizeClasses = {
    sm: "px-2 py-0.5 text-[10px] font-semibold tracking-wider",
    md: "px-2.5 py-1 text-xs font-semibold tracking-wider",
    lg: "px-3 py-1.5 text-sm font-semibold tracking-wider",
  };

  return (
    <span
      className={`inline-flex items-center justify-center uppercase rounded-full shadow-sm ${config.bg} ${config.text} ${sizeClasses[size]} ${className}`}
    >
      {type}
    </span>
  );
}
