import { type ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "ghost" | "active" | "danger";
  size?: "sm" | "md" | "icon";
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "md", children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center rounded font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-40 disabled:pointer-events-none",
          {
            "bg-surface-2 border border-border text-white hover:bg-surface-3 hover:border-border-subtle":
              variant === "default",
            "bg-transparent border border-transparent text-zinc-400 hover:text-white hover:bg-surface-2":
              variant === "ghost",
            "bg-accent text-white border border-accent hover:bg-accent-hover":
              variant === "active",
            "bg-red-900/40 border border-red-700/50 text-red-400 hover:bg-red-900/60":
              variant === "danger",
          },
          {
            "px-3 py-1.5 text-xs gap-1.5": size === "sm",
            "px-4 py-2 text-sm gap-2": size === "md",
            "w-8 h-8 p-0 text-xs": size === "icon",
          },
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
