import type { Coupon } from "@/types/coupon";

// ==========================================
// RUBY WATCH - OFFER TYPES
// ==========================================

export type Offer = Coupon;

// ==========================================
// OFFER NOTIFICATION HISTORY
// ==========================================

export interface OfferNotificationHistory {
  userId: string;

  eventKeys: string[];

  updatedAt: string;
}