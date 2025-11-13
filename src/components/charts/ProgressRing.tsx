import React from "react";
import { cn } from "@/lib/utils";

interface ProgressRingProps {
  value: number; // 0-100
  size?: number; // px
  stroke?: number; // px
  label?: string;
  className?: string;
  colorClassName?: string; // e.g., 'text-primary'
}

/**
 * Minimal animated progress ring using pure SVG, tailored for dashboard metrics.
 */
export function ProgressRing({
  value,
  size = 96,
  stroke = 8,
  label,
  className,
  colorClassName = "text-primary",
}: ProgressRingProps) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, value));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className={cn("relative inline-flex items-center justify-center", className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          stroke="hsl(var(--muted))"
          fill="transparent"
          strokeWidth={stroke}
          r={radius}
          cx={size / 2}
          cy={size / 2}
          className="opacity-40"
        />
        <circle
          stroke="currentColor"
          fill="transparent"
          strokeWidth={stroke}
          r={radius}
          cx={size / 2}
          cy={size / 2}
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={offset}
          className={cn(colorClassName, "transition-[stroke-dashoffset] duration-700 ease-out drop-shadow")}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute text-center">
        <div className="text-lg font-semibold">{clamped}%</div>
        {label && <div className="text-xs text-muted-foreground">{label}</div>}
      </div>
      <div className="absolute inset-0 blur-xl rounded-full opacity-20" style={{ boxShadow: "var(--shadow-glow)" }} />
    </div>
  );
}


