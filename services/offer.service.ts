import { offers } from "@/data/offers";

import {
  STORAGE_KEYS,
  STORAGE_PREFIX,
} from "@/config/storageKeys";

import { isLocalMode } from "@/config/dataSource";

import { localDatabase } from "@/lib/localDatabase";

import {
  getPublicCoupons,
} from "@/services/coupon.service";

import {
  normalizeCouponCode,
} from "@/types/coupon";

import type {
  Offer,
  OfferNotificationHistory,
} from "@/types/offer";

import type {
  CreateNotificationPayload,
} from "@/types/notification";

// ==========================================
// FORMAT PRICE
// ==========================================

export function formatOfferPrice(
  amount: number
): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
}

// ==========================================
// GET ALL OFFERS
// ==========================================

export async function getAllOffers(): Promise<Offer[]> {
  if (!isLocalMode) {
    return [];
  }

  const storedOffers = localDatabase.read<Offer[]>(
    STORAGE_KEYS.COUPONS,
    offers
  );

  return Array.isArray(storedOffers)
    ? storedOffers
    : [];
}

// ==========================================
// GET ACTIVE PUBLIC OFFERS
// ==========================================

export async function getActiveOffers(): Promise<Offer[]> {
  const allOffers = await getAllOffers();

  const publicOffers = getPublicCoupons(allOffers);

  return publicOffers.filter(
    (offer) =>
      offer.isPublic === true
  );
}

// ==========================================
// GET FEATURED OFFERS
// ==========================================

export async function getFeaturedOffers(): Promise<Offer[]> {
  const activeOffers = await getActiveOffers();

  return activeOffers.filter(
    (offer) => offer.isFeatured === true
  );
}

// ==========================================
// GET OFFER BY ID
// ==========================================

export async function getOfferById(
  id: string
): Promise<Offer | undefined> {
  const allOffers = await getAllOffers();

  return allOffers.find(
    (offer) => offer.id === id
  );
}

// ==========================================
// GET OFFER BY CODE
// ==========================================

export async function getOfferByCode(
  code: string
): Promise<Offer | undefined> {
  const allOffers = await getAllOffers();

  const normalizedCode =
    normalizeCouponCode(code);

  return allOffers.find(
    (offer) =>
      normalizeCouponCode(offer.code) ===
      normalizedCode
  );
}

// ==========================================
// SUBSCRIBE TO OFFER CHANGES
// ==========================================

export function subscribeOffers(
  callback: () => void
): () => void {
  if (!isLocalMode) {
    return () => {};
  }

  return localDatabase.subscribe((key) => {
    if (
      key === STORAGE_KEYS.COUPONS ||
      key === STORAGE_KEYS.OFFERS ||
      key === "*"
    ) {
      callback();
    }
  });
}

// ==========================================
// GENERAL NOTIFICATION ELIGIBILITY
// ==========================================

export function canSendOfferNotification(
  offer: Offer
): boolean {
  if (!offer.isActive || offer.isPublic !== true) {
    return false;
  }

  // Customer-specific eligibility requires
  // verified order and coupon usage history.

  if (
    offer.firstOrderOnly ||
    offer.perUserLimit !== undefined
  ) {
    return false;
  }

  return true;
}

// ==========================================
// GENERATE UNIQUE OFFER EVENT KEY
// ==========================================

export function getOfferEventKey(
  offer: Offer
): string {
  return `promotion:${JSON.stringify([
    offer.id,
    normalizeCouponCode(offer.code),
    offer.discountType,
    offer.discountValue,
    offer.minimumOrderAmount ?? null,
    offer.maximumDiscount ?? null,
    offer.applicability ?? "all",
    [...(offer.categoryIds ?? [])].sort(),
    [...(offer.productIds ?? [])].sort(),
    [...(offer.brandIds ?? [])].sort(),
    offer.startsAt ?? null,
    offer.expiresAt ?? null,
  ])}`;
}

// ==========================================
// GENERATE OFFER MESSAGE
// ==========================================

export function getOfferNotificationMessage(
  offer: Offer
): string {
  const discount =
    offer.discountType === "percentage"
      ? `${offer.discountValue}% off`
      : `${formatOfferPrice(
          offer.discountValue
        )} off`;

  const messages = [
    `Get ${discount} with coupon code ${normalizeCouponCode(
      offer.code
    )}.`,
  ];

  if (
    typeof offer.minimumOrderAmount === "number" &&
    offer.minimumOrderAmount > 0
  ) {
    messages.push(
      `Minimum order ${formatOfferPrice(
        offer.minimumOrderAmount
      )}.`
    );
  }

  if (
    typeof offer.maximumDiscount === "number"
  ) {
    messages.push(
      `Maximum discount ${formatOfferPrice(
        offer.maximumDiscount
      )}.`
    );
  }

  if (offer.expiresAt) {
    const expiry = new Date(offer.expiresAt);

    if (!Number.isNaN(expiry.getTime())) {
      messages.push(
        `Expires ${expiry.toLocaleString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
          hour: "numeric",
          minute: "2-digit",
        })}.`
      );
    }
  }

  messages.push(
    "Applicable products and checkout conditions apply."
  );

  return messages.join(" ");
}

// ==========================================
// CREATE NOTIFICATION PAYLOAD
// ==========================================

export function createOfferNotification(
  offer: Offer,
  userId: string
): CreateNotificationPayload {
  return {
    userId,

    type: "offer",

    title:
      offer.title.trim() ||
      "Exclusive Ruby Watch Offer",

    message:
      getOfferNotificationMessage(offer),

    href: "/offers",

    priority: "normal",

    metadata: {
      eventKey: getOfferEventKey(offer),

      offerId: offer.id,

      couponCode: normalizeCouponCode(
        offer.code
      ),

      discountType: offer.discountType,

      discountValue: offer.discountValue,
    },
  };
}

// ==========================================
// CUSTOMER-SPECIFIC HISTORY KEY
// ==========================================

function getOfferHistoryKey(
  userId: string
): string {
  return `${STORAGE_PREFIX}offer_history_${encodeURIComponent(
    userId
  )}`;
}

// ==========================================
// GET PREVIOUS NOTIFICATION HISTORY
// ==========================================

export function getOfferNotificationHistory(
  userId: string
): OfferNotificationHistory {
  const history =
    localDatabase.read<OfferNotificationHistory>(
      getOfferHistoryKey(userId),
      {
        userId,
        eventKeys: [],
        updatedAt: "",
      }
    );

  if (
    history?.userId !== userId ||
    !Array.isArray(history.eventKeys)
  ) {
    return {
      userId,
      eventKeys: [],
      updatedAt: "",
    };
  }

  return history;
}

// ==========================================
// SAVE NOTIFICATION HISTORY
// ==========================================

export function markOfferNotificationSent(
  userId: string,
  eventKey: string
): void {
  const history =
    getOfferNotificationHistory(userId);

  if (history.eventKeys.includes(eventKey)) {
    return;
  }

  localDatabase.write<OfferNotificationHistory>(
    getOfferHistoryKey(userId),
    {
      userId,

      eventKeys: [
        ...history.eventKeys,
        eventKey,
      ],

      updatedAt: new Date().toISOString(),
    }
  );
}

// ==========================================
// SERVICE EXPORT
// ==========================================

export const offerService = {
  getAllOffers,

  getActiveOffers,

  getFeaturedOffers,

  getOfferById,

  getOfferByCode,

  subscribeOffers,

  formatOfferPrice,

  canSendOfferNotification,

  getOfferEventKey,

  getOfferNotificationMessage,

  createOfferNotification,

  getOfferNotificationHistory,

  markOfferNotificationSent,
};

export default offerService;