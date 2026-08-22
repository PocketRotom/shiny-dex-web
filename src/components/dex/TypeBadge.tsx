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
    hex: "#475569",
    borderHex: "#334155",
    textColor: "#FFFFFF",
  };

  const sizeClasses = {
    sm: "px-2 py-0.5 text-[10px] tracking-wider",
    md: "px-2.5 py-1 text-xs tracking-wider",
    lg: "px-3 py-1.5 text-sm tracking-wider",
  };

  return (
    <span
      style={{
        backgroundColor: config.hex,
        borderColor: config.borderHex,
        color: config.textColor,
      }}
      className={`inline-flex items-center justify-center uppercase font-black rounded-md border shadow-xs ${sizeClasses[size]} ${className}`}
    >
      {type}
    </span>
  );
}
