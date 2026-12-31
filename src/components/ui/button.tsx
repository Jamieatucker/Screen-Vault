import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "vault-press inline-flex min-h-11 items-center justify-center rounded-lg px-3 py-2 text-sm font-semibold disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-lions-blue text-[color:var(--theme-on-accent)]",
        secondary: "bg-lions-silver text-lions-navy",
        ghost: "border border-lions-silver bg-transparent text-lions-silver",
        destructive: "border border-lions-silver bg-transparent text-lions-silver",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface UiButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  children: ReactNode;
}

export function UiButton({ className, variant, children, type = "button", ...props }: UiButtonProps) {
  return (
    <button type={type} className={cn(buttonVariants({ variant }), className)} {...props}>
      {children}
    </button>
  );
}

export { buttonVariants };
