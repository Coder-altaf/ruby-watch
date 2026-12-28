import type { CartItem } from "@/types/cart";

// ==========================================
// RUBY WATCH
// COUPON TYPES & VALIDATION
// ==========================================

// ==========================================
// COUPON DISCOUNT TYPE
// ==========================================

export type CouponDiscountType =
  | "percentage"
  | "fixed";

// ==========================================
// COUPON STATUS
// ==========================================

export type CouponStatus =
  | "active"
  | "inactive"
  | "expired"
  | "upcoming"
  | "usage-limit-reached";

// ==========================================
// COUPON APPLICABILITY
// ==========================================

export type CouponApplicability =
  | "all"
  | "categories"
  | "products"
  | "brands";

// ==========================================
// COUPON INTERFACE
// ==========================================

export interface Coupon {
  id: string;

  code: string;

  title: string;

  description?: string;

  discountType: CouponDiscountType;

  discountValue: number;

  minimumOrderAmount?: number;

  maximumDiscount?: number;

  applicability?: CouponApplicability;

  categoryIds?: string[];

  productIds?: string[];

  brandIds?: string[];

  startsAt?: string;

  expiresAt?: string;

  usageLimit?: number;

  usedCount?: number;

  perUserLimit?: number;

  firstOrderOnly?: boolean;

  isActive: boolean;

  isFeatured?: boolean;

  isPublic?: boolean;

  sortOrder?: number;

  createdAt?: string;

  updatedAt?: string;
}

// ==========================================
// APPLIED COUPON
// ==========================================

export interface AppliedCoupon {
  id: string;

  code: string;

  title?: string;

  discountType: CouponDiscountType;

  discountValue: number;

  discountAmount: number;

  minimumOrderAmount?: number;

  maximumDiscount?: number;

  eligibleSubtotal: number;

  eligibleProductIds: string[];

  appliedAt: string;
}

// ==========================================
// COUPON VALIDATION ERROR
// ==========================================

export type CouponValidationError =
  | "INVALID_CODE"
  | "COUPON_NOT_FOUND"
  | "INVALID_CONFIGURATION"
  | "COUPON_INACTIVE"
  | "COUPON_EXPIRED"
  | "COUPON_NOT_STARTED"
  | "MINIMUM_ORDER_NOT_MET"
  | "USAGE_LIMIT_REACHED"
  | "USER_LIMIT_REACHED"
  | "FIRST_ORDER_ONLY"
  | "PRODUCT_NOT_ELIGIBLE"
  | "EMPTY_CART"
  | "INVALID_DISCOUNT"
  | "ALREADY_APPLIED"
  | "VERIFICATION_REQUIRED"
  | "UNKNOWN_ERROR";

// ==========================================
// VALIDATION INPUT
// ==========================================

export interface CouponValidationInput {
  code: string;

  items: CartItem[];

  subtotal: number;

  userId?: string;

  isFirstOrder?: boolean;

  userUsageCount?: number;

  appliedCouponCode?: string;

  currentDate?: string;
}

// ==========================================
// VALIDATION RESULT
// ==========================================

export type CouponValidationResult =
  | {
      success: true;

      message: string;

      coupon: Coupon;

      appliedCoupon: AppliedCoupon;

      discountAmount: number;

      eligibleSubtotal: number;

      finalSubtotal: number;
    }
  | {
      success: false;

      message: string;

      error: CouponValidationError;
    };

// ==========================================
// COUPON FILTERS
// ==========================================

export interface CouponFilters {
  search?: string;

  status?: CouponStatus;

  discountType?: CouponDiscountType;

  applicability?: CouponApplicability;

  categoryId?: string;

  productId?: string;

  brandId?: string;

  isFeatured?: boolean;

  isPublic?: boolean;

  isActive?: boolean;

  page?: number;

  limit?: number;
}

// ==========================================
// COUPON SORTING
// ==========================================

export type CouponSort =
  | "featured"
  | "newest"
  | "discount-high"
  | "discount-low"
  | "expiry-soon"
  | "minimum-order-low";

// ==========================================
// PAGINATED COUPON RESPONSE
// ==========================================

export interface PaginatedCoupons {
  coupons: Coupon[];

  total: number;

  currentPage: number;

  totalPages: number;

  limit: number;

  hasNextPage: boolean;

  hasPreviousPage: boolean;
}

// ==========================================
// CREATE COUPON PAYLOAD
// ==========================================

export type CreateCouponPayload = Omit<
  Coupon,
  "id" | "createdAt" | "updatedAt" | "usedCount"
>;

// ==========================================
// UPDATE COUPON PAYLOAD
// ==========================================

export interface UpdateCouponPayload {
  id: string;

  data: Partial<CreateCouponPayload>;
}

// ==========================================
// COUPON STATE
// ==========================================

export interface CouponState {
  coupons: Coupon[];

  availableCoupons: Coupon[];

  appliedCoupon: AppliedCoupon | null;

  couponCode: string;

  discountAmount: number;

  loading: boolean;

  error: string | null;

  successMessage: string | null;
}

// ==========================================
// NORMALIZE COUPON CODE
// ==========================================

export function normalizeCouponCode(
  code: string,
): string {
  return code.trim().toUpperCase();
}

// ==========================================
// VALIDATE COUPON CODE FORMAT
// ==========================================

export function isValidCouponCode(
  code: string,
): boolean {
  const normalizedCode =
    normalizeCouponCode(code);

  return /^[A-Z0-9_-]{1,50}$/.test(
    normalizedCode,
  );
}

// ==========================================
// VALIDATE NON-NEGATIVE AMOUNT
// ==========================================

export function isValidCouponAmount(
  amount: number,
): boolean {
  return (
    Number.isFinite(amount) &&
    amount >= 0
  );
}

// ==========================================
// VALIDATE DISCOUNT VALUE
// ==========================================

export function isValidCouponDiscount(
  discountType: CouponDiscountType,
  discountValue: number,
): boolean {
  if (
    !Number.isFinite(discountValue) ||
    discountValue <= 0
  ) {
    return false;
  }

  if (discountType === "percentage") {
    return discountValue <= 100;
  }

  return discountType === "fixed";
}

// ==========================================
// VALIDATE DATE
// ==========================================

export function isValidCouponDate(
  date: string,
): boolean {
  return (
    date.trim().length > 0 &&
    Number.isFinite(Date.parse(date))
  );
}

// ==========================================
// VALIDATE COUPON CONFIGURATION
// ==========================================

export function isValidCouponConfiguration(
  coupon: Coupon,
): boolean {
  if (
    !coupon.id?.trim() ||
    !coupon.title?.trim() ||
    !isValidCouponCode(coupon.code)
  ) {
    return false;
  }

  if (
    !isValidCouponDiscount(
      coupon.discountType,
      coupon.discountValue,
    )
  ) {
    return false;
  }

  if (
    coupon.minimumOrderAmount !== undefined &&
    !isValidCouponAmount(
      coupon.minimumOrderAmount,
    )
  ) {
    return false;
  }

  if (
    coupon.maximumDiscount !== undefined &&
    !isValidCouponAmount(
      coupon.maximumDiscount,
    )
  ) {
    return false;
  }

  if (
    coupon.startsAt !== undefined &&
    !isValidCouponDate(coupon.startsAt)
  ) {
    return false;
  }

  if (
    coupon.expiresAt !== undefined &&
    !isValidCouponDate(coupon.expiresAt)
  ) {
    return false;
  }

  if (
    coupon.startsAt &&
    coupon.expiresAt &&
    Date.parse(coupon.startsAt) >=
      Date.parse(coupon.expiresAt)
  ) {
    return false;
  }

  const countValues = [
    coupon.usageLimit,
    coupon.usedCount,
    coupon.perUserLimit,
  ];

  if (
    countValues.some(
      (value) =>
        value !== undefined &&
        (
          !Number.isSafeInteger(value) ||
          value < 0
        ),
    )
  ) {
    return false;
  }

  switch (coupon.applicability ?? "all") {
    case "all":
      return true;

    case "categories":
      return Boolean(
        coupon.categoryIds?.length,
      );

    case "products":
      return Boolean(
        coupon.productIds?.length,
      );

    case "brands":
      return Boolean(
        coupon.brandIds?.length,
      );

    default:
      return false;
  }
}

// ==========================================
// COUPON STATUS
// ==========================================

export function getCouponStatus(
  coupon: Coupon,
  currentDate: Date = new Date(),
): CouponStatus {
  const currentTime =
    currentDate.getTime();

  if (
    !coupon.isActive ||
    !Number.isFinite(currentTime) ||
    !isValidCouponConfiguration(coupon)
  ) {
    return "inactive";
  }

  if (
    coupon.expiresAt &&
    currentTime >=
      Date.parse(coupon.expiresAt)
  ) {
    return "expired";
  }

  if (
    coupon.startsAt &&
    currentTime <
      Date.parse(coupon.startsAt)
  ) {
    return "upcoming";
  }

  if (
    coupon.usageLimit !== undefined &&
    (coupon.usedCount ?? 0) >=
      coupon.usageLimit
  ) {
    return "usage-limit-reached";
  }

  return "active";
}

// ==========================================
// CHECK COUPON ACTIVE STATUS
// ==========================================

export function isCouponActive(
  coupon: Coupon,
  currentDate: Date = new Date(),
): boolean {
  return (
    getCouponStatus(
      coupon,
      currentDate,
    ) === "active"
  );
}

// ==========================================
// CHECK PRODUCT ELIGIBILITY
// ==========================================

export function isCouponProductEligible(
  coupon: Coupon,
  item: CartItem,
): boolean {
  const product = item.product;

  if (!product.isActive) {
    return false;
  }

  switch (coupon.applicability ?? "all") {
    case "all":
      return true;

    case "categories":
      return Boolean(
        coupon.categoryIds?.includes(
          product.categoryId,
        ),
      );

    case "products":
      return Boolean(
        coupon.productIds?.includes(
          product.id,
        ),
      );

    case "brands":
      return Boolean(
        product.brandId &&
        coupon.brandIds?.includes(
          product.brandId,
        ),
      );

    default:
      return false;
  }
}

// ==========================================
// GET ELIGIBLE CART ITEMS
// ==========================================

export function getCouponEligibleItems(
  coupon: Coupon,
  items: CartItem[],
): CartItem[] {
  return items.filter(
    (item) =>
      isCouponProductEligible(
        coupon,
        item,
      ),
  );
}

// ==========================================
// ROUND CURRENCY
// ==========================================

export function roundCouponAmount(
  amount: number,
): number {
  if (
    !Number.isFinite(amount) ||
    amount < 0
  ) {
    return 0;
  }

  return Math.round(amount * 100) / 100;
}

// ==========================================
// CALCULATE COUPON DISCOUNT
// ==========================================

export function calculateCouponDiscount(
  coupon: Coupon,
  eligibleSubtotal: number,
  orderSubtotal: number = eligibleSubtotal,
): number {
  if (
    !isValidCouponConfiguration(coupon) ||
    !isValidCouponAmount(eligibleSubtotal) ||
    !isValidCouponAmount(orderSubtotal) ||
    eligibleSubtotal <= 0 ||
    orderSubtotal <= 0 ||
    eligibleSubtotal > orderSubtotal
  ) {
    return 0;
  }

  const minimumOrderAmount =
    coupon.minimumOrderAmount ?? 0;

  if (
    orderSubtotal < minimumOrderAmount
  ) {
    return 0;
  }

  let discountAmount = 0;

  if (
    coupon.discountType === "percentage"
  ) {
    discountAmount =
      eligibleSubtotal *
      (coupon.discountValue / 100);
  } else {
    discountAmount =
      coupon.discountValue;
  }

  if (
    coupon.maximumDiscount !== undefined
  ) {
    discountAmount = Math.min(
      discountAmount,
      coupon.maximumDiscount,
    );
  }

  discountAmount = Math.min(
    discountAmount,
    eligibleSubtotal,
    orderSubtotal,
  );

  return roundCouponAmount(
    discountAmount,
  );
}

// ==========================================
// FORMAT COUPON DISCOUNT LABEL
// ==========================================

export function getCouponDiscountLabel(
  coupon: Coupon,
): string {
  if (
    coupon.discountType === "percentage"
  ) {
    return `${coupon.discountValue}% OFF`;
  }

  const formattedAmount =
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(coupon.discountValue);

  return `${formattedAmount} OFF`;
}