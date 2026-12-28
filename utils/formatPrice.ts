import { siteConfig } from "@/config/site";

export function formatPrice(price: number): string {
  return new Intl.NumberFormat(siteConfig.locale, {
    style: "currency",
    currency: siteConfig.currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(price);
}