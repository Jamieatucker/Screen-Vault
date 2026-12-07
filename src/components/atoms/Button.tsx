import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  children: ReactNode;
}

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  primary: "bg-lions-blue text-lions-white hover:bg-lions-blue-dark",
  secondary: "bg-lions-silver text-lions-navy hover:bg-lions-white",
  ghost: "bg-transparent text-lions-silver border border-lions-silver hover:text-lions-white",
  danger: "bg-transparent text-lions-silver border border-lions-silver hover:text-lions-white",
};

export function Button({
  variant = "primary",
  className = "",
  children,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`vault-press inline-flex min-h-11 items-center justify-center rounded-lg px-3 py-2 text-sm font-semibold disabled:opacity-50 ${VARIANT_CLASS[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
