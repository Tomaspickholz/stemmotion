import { type InputHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

interface SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: string;
  valueDisplay?: string;
}

export const Slider = forwardRef<HTMLInputElement, SliderProps>(
  ({ className, label, valueDisplay, ...props }, ref) => {
    return (
      <div className="flex items-center gap-2 w-full">
        {label && (
          <span className="text-xs text-zinc-400 shrink-0 w-20">{label}</span>
        )}
        <input
          ref={ref}
          type="range"
          className={cn(
            "flex-1 h-1 appearance-none rounded bg-surface-3 accent-accent cursor-pointer",
            "[&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-accent",
            className
          )}
          {...props}
        />
        {valueDisplay !== undefined && (
          <span className="text-xs font-mono text-zinc-300 w-9 text-right tabular-nums">
            {valueDisplay}
          </span>
        )}
      </div>
    );
  }
);
Slider.displayName = "Slider";
