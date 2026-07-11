import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merge Tailwind class names intelligently (shadcn/ui convention).
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/**
 * Format a number as a USD price string.
 */
export function formatPrice(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value || 0);
}

/**
 * Placeholder image used when a listing has no images.
 */
export const PLACEHOLDER_IMG =
  "https://placehold.co/800x600/1f2937/94a3b8?text=No+Image";

/**
 * onError handler for <img>: swap in the placeholder if the source fails to
 * load (e.g. a demo photo URL is unreachable). Prevents broken-image icons.
 */
export function imgFallback(e) {
  if (e.currentTarget.src !== PLACEHOLDER_IMG) {
    e.currentTarget.src = PLACEHOLDER_IMG;
  }
  e.currentTarget.onerror = null;
}
