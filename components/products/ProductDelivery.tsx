"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";

import {
  MapPin,
  Truck,
  Zap,
  Wallet,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  PackageCheck,
} from "lucide-react";

import {
  checkPincode,
  isValidPincode,
} from "@/services/pincode.service";

import {
  calculateDelivery,
} from "@/services/delivery.service";

import type {
  DeliveryCalculationResult,
  PincodeVerificationResult,
} from "@/types/delivery";

// ==========================================
// PRODUCT DELIVERY PROPS
// ==========================================

export interface ProductDeliveryProps {
  price?: number;
  quantity?: number;
  subtotal?: number;
  initialPincode?: string;
  title?: string;
  showTitle?: boolean;
  showExpress?: boolean;
  showCod?: boolean;
  showFreeDelivery?: boolean;
  showDeliveryEstimate?: boolean;
  disabled?: boolean;
  className?: string;

  onPincodeChange?: (
    pincode: string,
  ) => void;

  onVerificationComplete?: (
    result: PincodeVerificationResult,
  ) => void;
}

// ==========================================
// DELIVERY LOOKUP STATE
// ==========================================

interface ProductDeliveryState {
  verification: PincodeVerificationResult;
  standard: DeliveryCalculationResult | null;
  express: DeliveryCalculationResult | null;
}

// ==========================================
// FORMAT PRICE
// ==========================================

function formatPrice(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
}

// ==========================================
// NORMALIZE PINCODE
// ==========================================

function normalizePincode(value: string): string {
  return value
    .replace(/\D/g, "")
    .slice(0, 6);
}

// ==========================================
// DELIVERY METHOD CARD
// ==========================================

interface DeliveryMethodCardProps {
  name: string;
  express?: boolean;
  result: DeliveryCalculationResult;
  showEstimate: boolean;
}

function DeliveryMethodCard({
  name,
  express = false,
  result,
  showEstimate,
}: DeliveryMethodCardProps) {
  const Icon = express ? Zap : Truck;

  const available =
    result.success &&
    result.status === "available" &&
    result.deliveryCharge !== null;

  return (
    <div className="flex items-start gap-3 rounded-lg border border-[#E7E1DA] bg-white p-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#800020]/5 text-[#800020]">
        <Icon size={18} />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-semibold text-gray-900">
            {name}
          </h4>

          {available && (
            <span
              className={
                result.isFreeDelivery
                  ? "text-xs font-semibold text-green-700"
                  : "text-xs font-semibold text-gray-900"
              }
            >
              {result.isFreeDelivery
                ? "FREE"
                : formatPrice(
                    result.deliveryCharge ?? 0,
                  )}
            </span>
          )}
        </div>

        {available ? (
          <>
            {showEstimate &&
              result.estimatedDelivery && (
                <p className="mt-1 text-xs text-gray-600">
                  {
                    result.estimatedDelivery
                      .label
                  }
                </p>
              )}

            <p className="mt-1 flex items-center gap-1 text-xs text-green-700">
              <CheckCircle2 size={13} />

              Available
            </p>
          </>
        ) : (
          <p className="mt-1 text-xs text-amber-700">
            {result.error?.message ||
              result.message ||
              "Currently unavailable"}
          </p>
        )}
      </div>
    </div>
  );
}

// ==========================================
// MAIN PRODUCT DELIVERY COMPONENT
// ==========================================

export function ProductDelivery({
  price,
  quantity = 1,
  subtotal,
  initialPincode = "",
  title = "Delivery & Services",
  showTitle = true,
  showExpress = true,
  showCod = true,
  showFreeDelivery = true,
  showDeliveryEstimate = true,
  disabled = false,
  className = "",
  onPincodeChange,
  onVerificationComplete,
}: ProductDeliveryProps) {
  // ========================================
  // STATE
  // ========================================

  const [pincode, setPincode] = useState(
    () => normalizePincode(initialPincode),
  );

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [result, setResult] =
    useState<ProductDeliveryState | null>(
      null,
    );

  // ========================================
  // REQUEST PROTECTION
  // ========================================

  const requestIdRef = useRef(0);

  const controllerRef =
    useRef<AbortController | null>(null);

  // ========================================
  // PRODUCT SUBTOTAL
  // ========================================

  const safeQuantity =
    Number.isFinite(quantity)
      ? Math.max(1, Math.floor(quantity))
      : 1;

  const rawSubtotal =
    subtotal ??
    (
      typeof price === "number"
        ? price * safeQuantity
        : undefined
    );

  const orderSubtotal =
    typeof rawSubtotal === "number" &&
    Number.isFinite(rawSubtotal) &&
    rawSubtotal >= 0
      ? rawSubtotal
      : null;

  // ========================================
  // CANCEL REQUEST ON UNMOUNT
  // ========================================

  useEffect(() => {
    return () => {
      requestIdRef.current += 1;

      controllerRef.current?.abort();
    };
  }, []);

  // ========================================
  // PINCODE INPUT CHANGE
  // ========================================

  const handlePincodeChange = (
    value: string,
  ) => {
    const normalized =
      normalizePincode(value);

    requestIdRef.current += 1;

    controllerRef.current?.abort();

    setPincode(normalized);

    setResult(null);

    setError("");

    setLoading(false);

    onPincodeChange?.(normalized);
  };

  // ========================================
  // CHECK DELIVERY
  // ========================================

  const verifyDelivery = async (
    forceRefresh = false,
  ) => {
    if (disabled) {
      return;
    }

    const code = pincode.trim();

    setError("");

    if (!isValidPincode(code)) {
      setResult(null);

      setError(
        "Please enter a valid 6-digit Indian pincode.",
      );

      return;
    }

    controllerRef.current?.abort();

    const controller =
      new AbortController();

    controllerRef.current = controller;

    const requestId =
      ++requestIdRef.current;

    const isCurrentRequest = () =>
      requestIdRef.current === requestId &&
      !controller.signal.aborted;

    setLoading(true);

    setResult(null);

    try {
      // ====================================
      // VERIFY POSTAL PINCODE
      // ====================================

      const verification =
        await checkPincode(code, {
          signal: controller.signal,
          forceRefresh,
        });

      if (!isCurrentRequest()) {
        return;
      }

      // Postal API error.

      if (
        verification.status === "not-checked"
      ) {
        setError(
          verification.message ||
            "Unable to verify pincode. Please try again.",
        );

        return;
      }

      // Invalid or non-serviceable pincode.

      if (
        !verification.isValid ||
        !verification.isServiceable
      ) {
        setResult({
          verification,
          standard: null,
          express: null,
        });

        onVerificationComplete?.(
          verification,
        );

        return;
      }

      // ====================================
      // CALCULATE DELIVERY CHARGES
      // ====================================

      let standard:
        | DeliveryCalculationResult
        | null = null;

      let express:
        | DeliveryCalculationResult
        | null = null;

      if (orderSubtotal !== null) {
        const calculationInput = {
          subtotal: orderSubtotal,

          totalQuantity: safeQuantity,

          pincode: code,

          couponDiscount: 0,

          taxAmount: 0,
        };

        const [
          standardResult,
          expressResult,
        ] = await Promise.all([
          verification.standardDeliveryAvailable
            ? calculateDelivery({
                ...calculationInput,
                method: "standard",
              })
            : Promise.resolve(null),

          showExpress &&
          verification.expressDeliveryAvailable
            ? calculateDelivery({
                ...calculationInput,
                method: "express",
              })
            : Promise.resolve(null),
        ]);

        standard = standardResult;

        express = expressResult;
      }

      // Ignore previous requests.

      if (!isCurrentRequest()) {
        return;
      }

      setResult({
        verification,
        standard,
        express,
      });

      onVerificationComplete?.(
        verification,
      );
    } catch (verificationError) {
      if (!isCurrentRequest()) {
        return;
      }

      setError(
        verificationError instanceof Error
          ? verificationError.message
          : "Unable to check delivery. Please try again.",
      );
    } finally {
      if (isCurrentRequest()) {
        setLoading(false);
      }
    }
  };

  // ========================================
  // FORM SUBMISSION
  // ========================================

  const handleSubmit = (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    event.stopPropagation();

    if (!loading && !disabled) {
      void verifyDelivery();
    }
  };

  // ========================================
  // DERIVED VALUES
  // ========================================

  const verification =
    result?.verification ?? null;

  const location =
    verification?.location ?? null;

  const isServiceable =
    verification?.isServiceable === true;

  const postalVerified =
    verification?.postalVerified === true;

  const isInvalid =
    verification?.status === "invalid";

  const freeDelivery =
    result?.standard?.freeDelivery ??
    result?.express?.freeDelivery ??
    null;

  const locationLabel = location
    ? [
        location.city,
        location.state,
        location.country,
      ]
        .filter(Boolean)
        .join(", ")
    : "";

  // ========================================
  // RENDER
  // ========================================

  return (
    <section
      className={[
        "rounded-xl border border-[#E7E1DA]",
        "bg-white p-4 sm:p-5",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* HEADER */}

      {showTitle && (
        <div className="mb-4 flex items-center gap-2">
          <Truck
            size={21}
            className="text-[#800020]"
          />

          <h3 className="text-base font-semibold text-gray-900">
            {title}
          </h3>
        </div>
      )}

      {/* PINCODE FORM */}

      <form
        onSubmit={handleSubmit}
        noValidate
      >
        <label
          className="mb-2 block text-xs font-medium text-gray-600"
        >
          Enter delivery pincode
        </label>

        <div className="flex min-w-0 items-center overflow-hidden rounded-lg border border-[#DED9D3] bg-white focus-within:border-[#800020] focus-within:ring-1 focus-within:ring-[#800020]">
          <MapPin
            size={18}
            className="ml-3 shrink-0 text-[#800020]"
          />

          <input
            type="text"
            inputMode="numeric"
            autoComplete="postal-code"
            aria-label="Delivery pincode"
            aria-invalid={
              Boolean(error) || isInvalid
            }
            maxLength={6}
            value={pincode}
            disabled={disabled}
            onChange={(event) =>
              handlePincodeChange(
                event.target.value,
              )
            }
            placeholder="Enter pincode"
            className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm outline-none placeholder:text-gray-400 disabled:opacity-50"
          />

          <button
            type="submit"
            disabled={
              disabled ||
              loading ||
              pincode.length !== 6
            }
            className="flex shrink-0 items-center gap-1.5 px-4 py-3 text-sm font-semibold text-[#800020] transition-colors hover:bg-[#800020]/5 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <Loader2
                size={17}
                className="animate-spin"
              />
            ) : (
              "Check"
            )}
          </button>
        </div>
      </form>

      {/* DEFAULT MESSAGE */}

      {!result && !error && !loading && (
        <p className="mt-2 text-xs leading-relaxed text-gray-500">
          Check delivery availability,
          shipping charges and payment
          options for your location.
        </p>
      )}

      {/* LOADING */}

      {loading && (
        <div
          role="status"
          className="mt-3 flex items-center gap-2 rounded-lg bg-[#F5F1EC] p-3 text-xs text-[#800020]"
        >
          <Loader2
            size={16}
            className="animate-spin"
          />

          Checking delivery availability...
        </div>
      )}

      {/* API ERROR */}

      {error && (
        <div
          role="alert"
          className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3"
        >
          <div className="flex items-start gap-2 text-xs text-red-700">
            <AlertCircle
              size={16}
              className="shrink-0"
            />

            <p>{error}</p>
          </div>

          {isValidPincode(pincode) && (
            <button
              type="button"
              disabled={loading || disabled}
              onClick={() =>
                void verifyDelivery(true)
              }
              className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-red-700 hover:underline disabled:opacity-50"
            >
              <RefreshCw size={13} />

              Try Again
            </button>
          )}
        </div>
      )}

      {/* VERIFICATION RESULT */}

      {verification && !loading && (
        <div className="mt-4 space-y-3">
          {/* LOCATION STATUS */}

          <div
            role="status"
            className={[
              "rounded-lg border p-3",

              isServiceable
                ? "border-green-200 bg-green-50 text-green-800"
                : isInvalid
                  ? "border-red-200 bg-red-50 text-red-700"
                  : "border-amber-200 bg-amber-50 text-amber-800",
            ].join(" ")}
          >
            <div className="flex items-start gap-2">
              {isServiceable ? (
                <CheckCircle2
                  size={18}
                  className="shrink-0"
                />
              ) : (
                <AlertCircle
                  size={18}
                  className="shrink-0"
                />
              )}

              <div className="min-w-0">
                <p className="text-sm font-semibold">
                  {isServiceable
                    ? "Delivery Available"
                    : isInvalid
                      ? "Invalid Pincode"
                      : postalVerified
                        ? "Pincode Verified"
                        : "Delivery Unavailable"}
                </p>

                {locationLabel && (
                  <p className="mt-1 text-xs font-medium">
                    {locationLabel}
                  </p>
                )}

                <p className="mt-1 text-xs leading-relaxed">
                  {verification.message}
                </p>
              </div>
            </div>
          </div>

          {/* DELIVERY METHODS */}

          {isServiceable && (
            <>
              {result?.standard && (
                <DeliveryMethodCard
                  name="Standard Delivery"
                  result={result.standard}
                  showEstimate={
                    showDeliveryEstimate
                  }
                />
              )}

              {showExpress &&
                result?.express && (
                  <DeliveryMethodCard
                    name="Express Delivery"
                    express
                    result={result.express}
                    showEstimate={
                      showDeliveryEstimate
                    }
                  />
                )}

              {/* NO PRODUCT PRICE PROVIDED */}

              {orderSubtotal === null && (
                <div className="rounded-lg border border-[#E7E1DA] bg-[#F5F1EC]/50 p-3">
                  {verification.standardDeliveryAvailable && (
                    <p className="flex items-center gap-2 text-xs text-gray-700">
                      <Truck
                        size={16}
                        className="text-[#800020]"
                      />

                      Standard delivery available
                    </p>
                  )}

                  {showExpress &&
                    verification.expressDeliveryAvailable && (
                      <p className="mt-2 flex items-center gap-2 text-xs text-gray-700">
                        <Zap
                          size={16}
                          className="text-[#800020]"
                        />

                        Express delivery available
                      </p>
                    )}

                  <p className="mt-2 text-xs text-gray-500">
                    Shipping charges will be
                    calculated at checkout.
                  </p>
                </div>
              )}

              {/* CASH ON DELIVERY */}

              {showCod && (
                <div className="flex items-start gap-3 rounded-lg border border-[#E7E1DA] p-3">
                  <Wallet
                    size={19}
                    className="mt-0.5 shrink-0 text-[#800020]"
                  />

                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      Cash on Delivery
                    </p>

                    <p
                      className={[
                        "mt-1 text-xs",

                        verification.cashOnDeliveryAvailable
                          ? "text-green-700"
                          : "text-gray-500",
                      ].join(" ")}
                    >
                      {verification.cashOnDeliveryAvailable
                        ? "Supported for this pincode. Order eligibility confirmed at checkout."
                        : "Not available for this pincode"}
                    </p>
                  </div>
                </div>
              )}

              {/* FREE DELIVERY */}

              {showFreeDelivery &&
                freeDelivery?.isEnabled && (
                  <div className="flex items-start gap-2 rounded-lg bg-[#F5F1EC] p-3">
                    <PackageCheck
                      size={18}
                      className="shrink-0 text-[#800020]"
                    />

                    <div className="flex-1">
                      <p className="text-xs font-semibold text-[#800020]">
                        {freeDelivery.isEligible
                          ? "Free Delivery Eligible"
                          : "Free Delivery Offer"}
                      </p>

                      <p className="mt-1 text-xs leading-relaxed text-gray-600">
                        {freeDelivery.message}
                      </p>

                      {freeDelivery.progress !== null &&
                        !freeDelivery.isEligible && (
                          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#E7E1DA]">
                            <div
                              className="h-full rounded-full bg-[#800020] transition-all"
                              style={{
                                width: `${Math.min(
                                  100,
                                  Math.max(
                                    0,
                                    freeDelivery.progress,
                                  ),
                                )}%`,
                              }}
                            />
                          </div>
                        )}
                    </div>
                  </div>
                )}

              {/* DELIVERY DISCLAIMER */}

              <p className="text-[11px] leading-relaxed text-gray-500">
                Final delivery charges,
                estimated dates and payment
                eligibility are confirmed
                during checkout.
              </p>
            </>
          )}
        </div>
      )}
    </section>
  );
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default ProductDelivery;