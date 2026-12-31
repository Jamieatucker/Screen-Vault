import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge Tailwind class lists the same way shadcn primitives do. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
