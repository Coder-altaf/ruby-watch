import type { Coupon, CouponValidationInput, CouponValidationResult, CouponValidationError, CouponFilters, CouponSort, PaginatedCoupons } from "@/types/coupon";

import {
  normalizeCouponCode,
  isValidCouponCode,
  isValidCouponConfiguration,
  getCouponStatus,
  getCouponEligibleItems,
  calculateCouponDiscount,
  roundCouponAmount,
} from "@/types/coupon";

import {
  getCartItemTotal,
  isCartItemAvailable,
} from "@/store/slices/cartSlice";

// ==========================================
// COUPON SERVICE
// ==========================================

function failure(
  error: CouponValidationError,
  message: string,
): CouponValidationResult {
  return {
    success: false,
    error,
    message,
  };
}

// ==========================================
// GET COUPON BY CODE
// ==========================================

export function getCouponByCode(
  coupons: Coupon[],
  code: string,
): Coupon | undefined {
  const normalizedCode = normalizeCouponCode(code);

  return coupons.find(
    (coupon) =>
      normalizeCouponCode(coupon.code) === normalizedCode,
  );
}

// ==========================================
// GET COUPON BY ID
// ==========================================

export function getCouponById(
  coupons: Coupon[],
  id: string,
): Coupon | undefined {
  return coupons.find(
    (coupon) => coupon.id === id,
  );
}

// ==========================================
// GET ACTIVE COUPONS
// ==========================================

export function getActiveCoupons(
  coupons: Coupon[],
  currentDate = new Date(),
): Coupon[] {
  return coupons.filter(
    (coupon) =>
      getCouponStatus(coupon, currentDate) === "active",
  );
}

// ==========================================
// GET PUBLIC COUPONS
// ==========================================

export function getPublicCoupons(
  coupons: Coupon[],
  currentDate = new Date(),
): Coupon[] {
  return getActiveCoupons(coupons, currentDate)
    .filter((coupon) => coupon.isPublic !== false)
    .sort(
      (a, b) =>
        (a.sortOrder ?? 0) - (b.sortOrder ?? 0),
    );
}

// ==========================================
// GET FEATURED COUPONS
// ==========================================

export function getFeaturedCoupons(
  coupons: Coupon[],
): Coupon[] {
  return getPublicCoupons(coupons).filter(
    (coupon) => coupon.isFeatured === true,
  );
}

// ==========================================
// FILTER COUPONS
// ==========================================

export function filterCoupons(
  coupons: Coupon[],
  filters: CouponFilters = {},
  currentDate = new Date(),
): Coupon[] {
  const search = filters.search?.trim().toLowerCase();

  return coupons.filter((coupon) => {
    if (
      search &&
      ![
        coupon.code,
        coupon.title,
        coupon.description ?? "",
      ].some((value) =>
        value.toLowerCase().includes(search),
      )
    ) {
      return false;
    }

    if (
      filters.status &&
      getCouponStatus(coupon, currentDate) !== filters.status
    ) {
      return false;
    }

    if (
      filters.discountType &&
      coupon.discountType !== filters.discountType
    ) {
      return false;
    }

    if (
      filters.applicability &&
      (coupon.applicability ?? "all") !== filters.applicability
    ) {
      return false;
    }

    if (
      filters.isActive !== undefined &&
      coupon.isActive !== filters.isActive
    ) {
      return false;
    }

    if (
      filters.isFeatured !== undefined &&
      Boolean(coupon.isFeatured) !== filters.isFeatured
    ) {
      return false;
    }

    if (
      filters.isPublic !== undefined &&
      (coupon.isPublic !== false) !== filters.isPublic
    ) {
      return false;
    }

    if (
      filters.categoryId &&
      !coupon.categoryIds?.includes(filters.categoryId)
    ) {
      return false;
    }

    if (
      filters.productId &&
      !coupon.productIds?.includes(filters.productId)
    ) {
      return false;
    }

    if (
      filters.brandId &&
      !coupon.brandIds?.includes(filters.brandId)
    ) {
      return false;
    }

    return true;
  });
}

// ==========================================
// SORT COUPONS
// ==========================================

export function sortCoupons(
  coupons: Coupon[],
  sort: CouponSort = "featured",
): Coupon[] {
  const result = [...coupons];

  const getDate = (value?: string) => {
    const timestamp = Date.parse(value ?? "");

    return Number.isFinite(timestamp)
      ? timestamp
      : 0;
  };

  const getExpiry = (coupon: Coupon) => {
    const timestamp = Date.parse(coupon.expiresAt ?? "");

    return Number.isFinite(timestamp)
      ? timestamp
      : Number.MAX_SAFE_INTEGER;
  };

  switch (sort) {
    case "newest":
      return result.sort(
        (a, b) =>
          getDate(b.createdAt) - getDate(a.createdAt),
      );

    case "discount-high":
      return result.sort(
        (a, b) =>
          a.discountType.localeCompare(b.discountType) ||
          b.discountValue - a.discountValue,
      );

    case "discount-low":
      return result.sort(
        (a, b) =>
          a.discountType.localeCompare(b.discountType) ||
          a.discountValue - b.discountValue,
      );

    case "expiry-soon":
      return result.sort(
        (a, b) => getExpiry(a) - getExpiry(b),
      );

    case "minimum-order-low":
      return result.sort(
        (a, b) =>
          (a.minimumOrderAmount ?? 0) -
          (b.minimumOrderAmount ?? 0),
      );

    case "featured":
    default:
      return result.sort(
        (a, b) =>
          Number(Boolean(b.isFeatured)) -
            Number(Boolean(a.isFeatured)) ||
          (a.sortOrder ?? 0) - (b.sortOrder ?? 0),
      );
  }
}

// ==========================================
// PAGINATE COUPONS
// ==========================================

export function paginateCoupons(
  coupons: Coupon[],
  page = 1,
  limit = 12,
): PaginatedCoupons {
  const safeLimit = Number.isSafeInteger(limit)
    ? Math.min(100, Math.max(1, limit))
    : 12;

  const total = coupons.length;

  const totalPages = Math.ceil(total / safeLimit);

  const currentPage = Math.min(
    Math.max(
      1,
      Number.isSafeInteger(page) ? page : 1,
    ),
    Math.max(1, totalPages),
  );

  const start = (currentPage - 1) * safeLimit;

  return {
    coupons: coupons.slice(start, start + safeLimit),
    total,
    currentPage,
    totalPages,
    limit: safeLimit,
    hasNextPage: currentPage < totalPages,
    hasPreviousPage: currentPage > 1,
  };
}

// ==========================================
// VALIDATE COUPON
// ==========================================

export function validateCoupon(
  coupons: Coupon[],
  input: CouponValidationInput,
): CouponValidationResult {
  const {
    code,
    items,
    subtotal,
    isFirstOrder,
    userUsageCount,
    appliedCouponCode,
    currentDate,
  } = input;

  const normalizedCode = normalizeCouponCode(code);

  // Validate coupon format.

  if (!isValidCouponCode(normalizedCode)) {
    return failure(
      "INVALID_CODE",
      "Please enter a valid coupon code.",
    );
  }

  // Validate cart.

  if (!items.length) {
    return failure(
      "EMPTY_CART",
      "Your shopping cart is empty.",
    );
  }

  if (
    items.some((item) => !isCartItemAvailable(item))
  ) {
    return failure(
      "UNKNOWN_ERROR",
      "Please update unavailable cart products first.",
    );
  }

  // Calculate actual cart subtotal.

  const actualSubtotal = roundCouponAmount(
    items.reduce(
      (total, item) => total + getCartItemTotal(item),
      0,
    ),
  );

  if (
    !Number.isFinite(subtotal) ||
    subtotal < 0 ||
    Math.round(subtotal * 100) !==
      Math.round(actualSubtotal * 100)
  ) {
    return failure(
      "UNKNOWN_ERROR",
      "Your cart amount has changed. Please try again.",
    );
  }

  // Find matching coupon.

  const matches = coupons.filter(
    (coupon) =>
      normalizeCouponCode(coupon.code) === normalizedCode,
  );

  if (matches.length > 1) {
    return failure(
      "INVALID_CONFIGURATION",
      "Duplicate coupon configuration found.",
    );
  }

  const coupon = matches[0];

  if (!coupon) {
    return failure(
      "COUPON_NOT_FOUND",
      "This coupon code does not exist.",
    );
  }

  // Validate coupon configuration.

  if (!isValidCouponConfiguration(coupon)) {
    return failure(
      "INVALID_CONFIGURATION",
      "This coupon is not configured correctly.",
    );
  }

  const now = currentDate
    ? new Date(currentDate)
    : new Date();

  if (!Number.isFinite(now.getTime())) {
    return failure(
      "INVALID_CONFIGURATION",
      "Unable to validate the coupon date.",
    );
  }

  // Validate coupon status.

  const status = getCouponStatus(coupon, now);

  switch (status) {
    case "inactive":
      return failure(
        "COUPON_INACTIVE",
        "This coupon is currently inactive.",
      );

    case "expired":
      return failure(
        "COUPON_EXPIRED",
        "This coupon has expired.",
      );

    case "upcoming":
      return failure(
        "COUPON_NOT_STARTED",
        "This coupon is not available yet.",
      );

    case "usage-limit-reached":
      return failure(
        "USAGE_LIMIT_REACHED",
        "This coupon has reached its usage limit.",
      );
  }

  // Prevent applying the same coupon twice.

  if (
    appliedCouponCode &&
    normalizeCouponCode(appliedCouponCode) === normalizedCode
  ) {
    return failure(
      "ALREADY_APPLIED",
      "This coupon is already applied.",
    );
  }

  // Validate minimum order amount.

  const minimumOrderAmount =
    coupon.minimumOrderAmount ?? 0;

  if (actualSubtotal < minimumOrderAmount) {
    const remainingAmount = roundCouponAmount(
      minimumOrderAmount - actualSubtotal,
    );

    return failure(
      "MINIMUM_ORDER_NOT_MET",
      `Add ₹${remainingAmount.toLocaleString("en-IN")} more to use this coupon.`,
    );
  }

  // Validate first order requirement.

  if (coupon.firstOrderOnly) {
    if (isFirstOrder === undefined) {
      return failure(
        "VERIFICATION_REQUIRED",
        "First-order eligibility must be verified.",
      );
    }

    if (!isFirstOrder) {
      return failure(
        "FIRST_ORDER_ONLY",
        "This coupon is available for first orders only.",
      );
    }
  }

  // Validate user-specific usage limits.

  if (coupon.perUserLimit !== undefined) {
    if (
      userUsageCount === undefined ||
      !Number.isSafeInteger(userUsageCount) ||
      userUsageCount < 0
    ) {
      return failure(
        "VERIFICATION_REQUIRED",
        "Your coupon usage must be verified.",
      );
    }

    if (userUsageCount >= coupon.perUserLimit) {
      return failure(
        "USER_LIMIT_REACHED",
        "You have reached the usage limit for this coupon.",
      );
    }
  }

  // Get eligible products.

  const eligibleItems = getCouponEligibleItems(
    coupon,
    items,
  );

  if (!eligibleItems.length) {
    return failure(
      "PRODUCT_NOT_ELIGIBLE",
      "This coupon is not applicable to your selected products.",
    );
  }

  // Calculate eligible subtotal.

  const eligibleSubtotal = roundCouponAmount(
    eligibleItems.reduce(
      (total, item) => total + getCartItemTotal(item),
      0,
    ),
  );

  // Calculate final coupon discount.

  const discountAmount = calculateCouponDiscount(
    coupon,
    eligibleSubtotal,
    actualSubtotal,
  );

  if (discountAmount <= 0) {
    return failure(
      "INVALID_DISCOUNT",
      "This coupon does not provide a valid discount for your cart.",
    );
  }

  const finalSubtotal = roundCouponAmount(
    actualSubtotal - discountAmount,
  );

  // Successful validation.

  return {
    success: true,

    message: `Coupon ${normalizedCode} applied successfully.`,

    coupon,

    discountAmount,

    eligibleSubtotal,

    finalSubtotal,

    appliedCoupon: {
      id: coupon.id,

      code: normalizedCode,

      title: coupon.title,

      discountType: coupon.discountType,

      discountValue: coupon.discountValue,

      discountAmount,

      minimumOrderAmount: coupon.minimumOrderAmount,

      maximumDiscount: coupon.maximumDiscount,

      eligibleSubtotal,

      eligibleProductIds: [
        ...new Set(
          eligibleItems.map((item) => item.productId),
        ),
      ],

      appliedAt: now.toISOString(),
    },
  };
}

// ==========================================
// APPLY COUPON
// ==========================================

export function applyCartCoupon(
  coupons: Coupon[],
  input: CouponValidationInput,
): CouponValidationResult {
  return validateCoupon(coupons, input);
}

// ==========================================
// REVALIDATE APPLIED COUPON
// ==========================================

export function revalidateCartCoupon(
  coupons: Coupon[],
  input: CouponValidationInput,
): CouponValidationResult {
  return validateCoupon(coupons, {
    ...input,
    appliedCouponCode: undefined,
  });
}

// ==========================================
// GET APPLICABLE COUPONS
// ==========================================

export function getApplicableCoupons(
  coupons: Coupon[],
  input: Omit<CouponValidationInput, "code">,
): Coupon[] {
  const now = input.currentDate
    ? new Date(input.currentDate)
    : new Date();

  return getPublicCoupons(coupons, now).filter(
    (coupon) =>
      validateCoupon(coupons, {
        ...input,
        code: coupon.code,
        appliedCouponCode: undefined,
      }).success,
  );
}

// ==========================================
// GET BEST AVAILABLE COUPON
// ==========================================

export function getBestAvailableCoupon(
  coupons: Coupon[],
  input: Omit<CouponValidationInput, "code">,
): CouponValidationResult | null {
  let bestResult: CouponValidationResult | null = null;

  const now = input.currentDate
    ? new Date(input.currentDate)
    : new Date();

  for (const coupon of getPublicCoupons(coupons, now)) {
    const result = validateCoupon(coupons, {
      ...input,
      code: coupon.code,
      appliedCouponCode: undefined,
    });

    if (!result.success) {
      continue;
    }

    if (
      !bestResult ||
      !bestResult.success ||
      result.discountAmount > bestResult.discountAmount
    ) {
      bestResult = result;
    }
  }

  return bestResult;
}

// ==========================================
// REMOVE APPLIED COUPON
// ==========================================

export function removeCartCoupon() {
  return {
    success: true as const,
    appliedCoupon: null,
    discountAmount: 0,
    message: "Coupon removed successfully.",
  };
}

// ==========================================
// SERVICE EXPORT
// ==========================================

export const couponService = {
  getCouponByCode,
  getCouponById,
  getActiveCoupons,
  getPublicCoupons,
  getFeaturedCoupons,
  filterCoupons,
  sortCoupons,
  paginateCoupons,
  validateCoupon,
  applyCartCoupon,
  revalidateCartCoupon,
  getApplicableCoupons,
  getBestAvailableCoupon,
  removeCartCoupon,
};

export default couponService;