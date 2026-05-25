import { CONFIG } from "@/configs";

export function getMediaUrl(path?: string | null): string {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${CONFIG.BACKEND_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export function formatCompactNumber(value?: number | null): string {
  if (value == null || Number.isNaN(value)) return "0";
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
  return String(value);
}
