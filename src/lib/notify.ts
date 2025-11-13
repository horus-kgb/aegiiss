import { toast } from "sonner";

type Variant = "default" | "success" | "error" | "warning" | "info";

/**
 * Lightweight notification helper using Sonner with consistent styling.
 * Slides in from top-right with subtle blur backdrop.
 */
export function notify(message: string, variant: Variant = "default") {
  const base = {
    className:
      "backdrop-blur-md border border-border/50 shadow-2xl shadow-black/20",
    position: "top-right" as const,
    duration: 3500,
  };
  switch (variant) {
    case "success":
      return toast.success(message, base);
    case "error":
      return toast.error(message, base);
    case "warning":
      return toast(message, { ...base, className: base.className + " text-warning" });
    case "info":
      return toast(message, { ...base, className: base.className + " text-info" });
    default:
      return toast(message, base);
  }
}


