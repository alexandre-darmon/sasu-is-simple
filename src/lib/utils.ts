import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Geist draws the narrow no-break space of fr-FR too tight to separate thousands.
export const formatNumber = (value: number, options?: Intl.NumberFormatOptions): string =>
  new Intl.NumberFormat("fr-FR", options).format(value).replace(/\u202f/g, "\u00a0");
