import { clsx } from "clsx";
import type { ButtonHTMLAttributes, PropsWithChildren } from "react";

type ButtonProps = PropsWithChildren<
  ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: "primary" | "secondary" | "ghost";
    fullWidth?: boolean;
  }
>;

export function Button({
  children,
  className,
  variant = "primary",
  fullWidth = false,
  ...props
}: ButtonProps) {
  return (
    <button
      className={clsx(
        "inline-flex items-center justify-center rounded-full px-5 py-3 text-sm font-semibold transition duration-200",
        fullWidth && "w-full",
        variant === "primary" &&
          "bg-slate-950 text-white shadow-lg shadow-cyan-500/20 hover:-translate-y-0.5 hover:bg-cyan-500",
        variant === "secondary" &&
          "border border-white/15 bg-white/5 text-slate-100 backdrop-blur hover:bg-white/10",
        variant === "ghost" && "text-slate-200 hover:text-cyan-300",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
