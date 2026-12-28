    "use client";

    import {
    useEffect,
    useRef,
    useState,
    } from "react";

    import Link from "next/link";

    import { useRouter } from "next/navigation";

    import {
    MapPin,
    Plus,
    ArrowRight,
    ArrowLeft,
    CheckCircle2,
    AlertCircle,
    ShoppingBag,
    Truck,
    CreditCard,
    ShieldCheck,
    Loader2,
    ReceiptText,
    RefreshCw,
    X,
    } from "lucide-react";

    import {
    motion,
    AnimatePresence,
    useReducedMotion,
    } from "framer-motion";

    import AddressForm, {
    validateAddressForm,
    getAddressFormValues,
    type AddressPincodeVerification,
    } from "@/components/checkout/AddressForm";

    import AddressCard, {
    AddressCardSkeleton,
    formatFullAddress,
    formatAddressPhone,
    } from "@/components/checkout/AddressCard";

    import {
    calculateCartSummary,
    type CartSummaryValues,
    } from "@/components/cart/CartSummary";

    import {
    getCartListStatistics,
    } from "@/components/cart/CartList";

    import {
    formatCartPrice,
    } from "@/components/cart/CartItem";

    import {
    useAppDispatch,
    useAppSelector,
    useAppStore,
    } from "@/store/hooks";

    import {
    selectCartItems,
    } from "@/store/slices/cartSlice";

    import {
    addAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
    setSelectedAddress,
    selectAddresses,
    selectCurrentAddress,
    selectSelectedAddressId,
    selectAddressLoading,
    selectAddressError,
    selectAddressSuccess,
    clearAddressMessages,
    } from "@/store/slices/addressSlice";

    import {
    setShippingAddress,
    setBillingAddress,
    setSameAsShipping,
    setCheckoutStep,
    nextCheckoutStep,
    setCheckoutPincode,
    syncCartSummary,
    selectShippingAddress,
    selectBillingAddress,
    selectSameAsShipping,
    selectCheckoutPincode,
    selectCheckoutDeliveryResult,
    selectCheckoutDeliveryError,
    selectIsCheckoutDeliveryConfirmed,
    clearCheckoutMessages,
    } from "@/store/slices/checkoutSlice";

    import {
    useCheckoutDelivery,
    requestCheckoutDeliveryQuote,
    } from "@/hooks/useCheckoutDelivery";

    import {
    addressService,
    } from "@/services/address.service";

    import {
    checkPincode,
    verifyPincode,
    } from "@/services/pincode.service";

    import type {
    Address,
    CreateAddressPayload,
    } from "@/types/address";

    import type {
    CheckoutSummary,
    } from "@/types/checkout";

    import type {
    DeliveryMethod,
    } from "@/types/delivery";

    // ==========================================
    // RUBY WATCH — CHECKOUT ADDRESS PAGE
    // ==========================================

    // ==========================================
    // ADDRESS PAGE PROPS
    // ==========================================

    export interface AddressPageProps {
    title?: string;

    description?: string;

    cartHref?: string;

    paymentHref?: string;

    showHeader?: boolean;

    showBillingAddress?: boolean;

    showDeliveryInformation?: boolean;

    showDeliveryOptions?: boolean;

    showOrderSummary?: boolean;

    showContinueButton?: boolean;

    showBackButton?: boolean;

    showSecurity?: boolean;

    loading?: boolean;

    disabled?: boolean;

    animated?: boolean;

    onContinue?: () =>
        void | Promise<void>;

    onBack?: () => void;

    className?: string;
    }

    // ==========================================
    // ADDRESS EDITOR STATE
    // ==========================================

    interface AddressEditorState {
    purpose: "shipping" | "billing";

    address: Address | null;
    }

    // ==========================================
    // ACTION RESULT
    // ==========================================

    interface AddressActionResult {
    success: boolean;

    message?: string;
    }

    // ==========================================
    // AMOUNT COMPARISON
    // ==========================================

    function amountsMatch(
    first: number,

    second: number,
    ): boolean {
    return (
        Number.isFinite(first) &&
        Number.isFinite(second) &&
        Math.round(first * 100) ===
        Math.round(second * 100)
    );
    }

    // ==========================================
    // ADDRESS COMPARISON
    // ==========================================

    function addressesMatch(
    first: Address | null,

    second: Address | null,
    ): boolean {
    if (!first || !second) {
        return first === second;
    }

    return (
        first.id === second.id &&

        first.userId === second.userId &&

        first.fullName === second.fullName &&

        first.phone === second.phone &&

        first.alternatePhone === second.alternatePhone &&

        first.addressLine1 === second.addressLine1 &&

        first.addressLine2 === second.addressLine2 &&

        first.landmark === second.landmark &&

        first.city === second.city &&

        first.state === second.state &&

        first.pincode === second.pincode &&

        first.country === second.country &&

        first.type === second.type &&

        first.isDefault === second.isDefault &&

        first.updatedAt === second.updatedAt
    );
    }

    // ==========================================
    // CART SUMMARY VALIDATION
    // ==========================================

    function baseSummaryMatches(
    cart: CartSummaryValues,

    checkout: CheckoutSummary,
    ): boolean {
    return (
        cart.totalProducts ===
        checkout.totalItems &&

        cart.totalQuantity ===
        checkout.totalQuantity &&

        amountsMatch(
        cart.subtotal,

        checkout.subtotal,
        ) &&

        amountsMatch(
        cart.originalTotal,

        checkout.originalTotal,
        )
    );
    }

    // ==========================================
    // PINCODE SERVICE ADAPTER
    // ==========================================

    export async function verifyAddressPincode(
    pincode: string,
    ): Promise<AddressPincodeVerification> {
    const result =
        await checkPincode(pincode);

    const status =
        result.status === "serviceable"
        ? "serviceable"
        : result.status === "not-serviceable"
            ? "not-serviceable"
            : "invalid";

    return {
        status,

        message:
        result.message,

        city:
        result.location?.city,

        state:
        result.location?.state,
    };
    }

    // ==========================================
    // ADDRESS VALIDATION
    // ==========================================

    function isCompleteAddress(
    address: Address | null,
    ): boolean {
    if (!address) {
        return false;
    }

    return (
        Object.keys(
        validateAddressForm(
            getAddressFormValues(address),
        ),
        ).length === 0
    );
    }

    // ==========================================
    // ADDRESS PAGE HEADER
    // ==========================================

    function AddressPageHeader({
    title,

    description,
    }: {
    title: string;

    description: string;
    }) {
    return (
        <section className="relative isolate mb-6 overflow-hidden rounded-2xl bg-gradient-to-br from-[#800020] via-[#68001A] to-[#35000D] px-5 py-7 sm:px-8 sm:py-10">

        {/* Decorative background */}

        <div
            aria-hidden="true"

            className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full border border-[#D4A64E]/20"
        />

        <div
            aria-hidden="true"

            className="pointer-events-none absolute -right-8 -top-16 h-56 w-56 rounded-full border border-white/10"
        />

        {/* Header content */}

        <div className="relative flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-[#D4A64E] sm:h-16 sm:w-16">
            <MapPin
                size={29}

                strokeWidth={1.7}

                aria-hidden="true"
            />
            </div>

            <div className="min-w-0">
            <h1 className="font-serif text-2xl font-semibold text-white sm:text-4xl">
                {title}
            </h1>

            <p className="mt-2 max-w-xl text-xs leading-relaxed text-white/75 sm:text-sm">
                {description}
            </p>
            </div>
        </div>
        </section>
    );
    }

    // ==========================================
    // SECTION HEADER
    // ==========================================

    function AddressSectionHeader({
    title,

    description,

    actionLabel,

    onAction,

    disabled = false,
    }: {
    title: string;

    description?: string;

    actionLabel?: string;

    onAction?: () => void;

    disabled?: boolean;
    }) {
    return (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
            <h2 className="font-serif text-xl font-semibold text-[#171717]">
            {title}
            </h2>

            {description && (
            <p className="mt-1 text-xs leading-relaxed text-gray-500">
                {description}
            </p>
            )}
        </div>

        {actionLabel &&
            onAction && (
            <button
                type="button"

                disabled={disabled}

                onClick={onAction}

                className="inline-flex items-center gap-1.5 rounded-lg border border-[#800020] px-3 py-2.5 text-xs font-semibold text-[#800020] transition-colors hover:bg-[#800020] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
                <Plus
                size={16}

                aria-hidden="true"
                />

                {actionLabel}
            </button>
            )}
        </div>
    );
    }

    // ==========================================
    // FEEDBACK MESSAGE
    // ==========================================

    function AddressFeedback({
    message,

    variant = "success",

    onDismiss,
    }: {
    message: string;

    variant?: "success" | "error";

    onDismiss?: () => void;
    }) {
    if (!message) {
        return null;
    }

    const isError =
        variant === "error";

    const Icon =
        isError
        ? AlertCircle
        : CheckCircle2;

    return (
        <div
        role={
            isError
            ? "alert"
            : "status"
        }

        className={[
            "mb-4 flex items-start gap-3",
            "rounded-xl border p-4",
            "text-sm",

            isError
            ? "border-red-200 bg-red-50 text-red-700"
            : "border-green-200 bg-green-50 text-green-700",
        ].join(" ")}
        >
        <Icon
            size={19}

            aria-hidden="true"

            className="shrink-0"
        />

        <p className="min-w-0 flex-1 break-words text-xs leading-relaxed sm:text-sm">
            {message}
        </p>

        {onDismiss && (
            <button
            type="button"

            aria-label="Dismiss message"

            onClick={onDismiss}

            className="shrink-0 rounded p-0.5"
            >
            <X size={16} />
            </button>
        )}
        </div>
    );
    }

    // ==========================================
    // EMPTY CART
    // ==========================================

    function EmptyCheckoutAddress({
    cartHref,
    }: {
    cartHref: string;
    }) {
    return (
        <section className="rounded-2xl border border-[#DED9D3] bg-white px-5 py-14 text-center">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#800020]/5 text-[#800020]">
            <ShoppingBag
            size={31}

            strokeWidth={1.6}
            />
        </div>

        <h2 className="font-serif text-2xl font-semibold text-[#171717]">
            Your shopping bag is empty
        </h2>

        <p className="mx-auto mt-2 max-w-sm text-sm text-gray-500">
            Add products to your cart before selecting a delivery address.
        </p>

        <Link
            href={cartHref}

            className="mt-6 inline-flex items-center justify-center gap-2 rounded-lg bg-[#800020] px-6 py-3 text-sm font-semibold text-white hover:bg-[#590016]"
        >
            <ArrowLeft size={17} />

            Back to Cart
        </Link>
        </section>
    );
    }

    // ==========================================
    // ADDRESS PAGE SKELETON
    // ==========================================

    export function AddressPageSkeleton() {
    return (
        <main
        aria-busy="true"

        aria-label="Loading checkout addresses"

        className="min-h-screen bg-[#F5F1EC]"
        >
        <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
            <div className="mb-6 h-32 animate-pulse rounded-2xl bg-[#800020]/10 motion-reduce:animate-none" />

            <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="grid gap-4 sm:grid-cols-2">
                <AddressCardSkeleton />

                <AddressCardSkeleton />
            </div>

            <div className="h-64 animate-pulse rounded-xl border border-[#DED9D3] bg-white motion-reduce:animate-none" />
            </div>
        </div>
        </main>
    );
    }

    // ==========================================
    // CHECKOUT TOTAL PREVIEW
    // ==========================================

    function AddressOrderSummary({
    summary,

    deliveryConfirmed,

    deliveryLoading,
    }: {
    summary: CheckoutSummary;

    deliveryConfirmed: boolean;

    deliveryLoading: boolean;
    }) {
    const codCharge =
        summary.codCharge ?? 0;

    const previewTotal =
        deliveryConfirmed
        ? summary.totalAmount
        : Math.max(
            0,

            summary.subtotal -
                summary.couponDiscount +
                summary.taxAmount,
            );

    return (
        <section className="overflow-hidden rounded-xl border border-[#DED9D3] bg-white shadow-sm">
        <div className="flex items-center gap-2 bg-gradient-to-br from-[#800020] to-[#590016] px-5 py-4 text-white">
            <ReceiptText
            size={21}

            className="text-[#D4A64E]"
            />

            <h2 className="font-serif text-xl font-semibold">
            Order Summary
            </h2>
        </div>

        <div className="space-y-4 p-5">

            {/* Items */}

            <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500">
                Total Items
            </span>

            <span className="font-semibold text-[#171717]">
                {summary.totalQuantity}
            </span>
            </div>

            {/* Original amount */}

            <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500">
                Total MRP
            </span>

            <span className="font-medium">
                {formatCartPrice(
                summary.originalTotal,
                )}
            </span>
            </div>

            {/* Product discount */}

            <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500">
                Product Discount
            </span>

            <span className="font-medium text-green-700">
                −{formatCartPrice(
                summary.productDiscount,
                )}
            </span>
            </div>

            {/* Subtotal */}

            <div className="flex items-center justify-between border-t border-dashed border-[#DED9D3] pt-3 text-sm">
            <span className="font-semibold">
                Subtotal
            </span>

            <span className="font-semibold">
                {formatCartPrice(
                summary.subtotal,
                )}
            </span>
            </div>

            {/* Coupon */}

            <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500">
                Coupon Discount
            </span>

            <span className="font-medium text-green-700">
                −{formatCartPrice(
                summary.couponDiscount,
                )}
            </span>
            </div>

            {/* Delivery */}

            <div className="flex items-center justify-between gap-3 text-sm">
            <span className="text-gray-500">
                Delivery Charges
            </span>

            {!deliveryConfirmed ? (
                <span className="text-xs text-gray-500">
                {deliveryLoading
                    ? "Calculating..."
                    : "Pending"}
                </span>
            ) : summary.deliveryCharge === 0 ? (
                <span className="font-semibold text-green-700">
                FREE
                </span>
            ) : (
                <span className="font-medium">
                {formatCartPrice(
                    summary.deliveryCharge,
                )}
                </span>
            )}
            </div>

            {/* COD charges */}

            {deliveryConfirmed &&
            codCharge > 0 && (
                <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">
                    COD Fee
                </span>

                <span className="font-medium">
                    {formatCartPrice(
                    codCharge,
                    )}
                </span>
                </div>
            )}

            {/* Tax */}

            {summary.taxAmount > 0 && (
            <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">
                Additional Tax
                </span>

                <span className="font-medium">
                {formatCartPrice(
                    summary.taxAmount,
                )}
                </span>
            </div>
            )}

            {/* Total amount */}

            <div
            aria-live="polite"

            className="flex items-center justify-between gap-3 border-t-2 border-dashed border-[#DED9D3] pt-4"
            >
            <div>
                <p className="text-sm font-semibold text-[#171717]">
                {deliveryConfirmed
                    ? "Current Total"
                    : "Total Before Delivery"}
                </p>

                {!deliveryConfirmed && (
                <p className="mt-1 text-[10px] text-gray-500">
                    Shipping charges not included
                </p>
                )}
            </div>

            <span className="text-xl font-bold tabular-nums text-[#800020]">
                {formatCartPrice(
                previewTotal,
                )}
            </span>
            </div>

            {/* Savings */}

            {summary.totalDiscount > 0 && (
            <div className="rounded-lg bg-green-50 p-3 text-xs font-semibold text-green-700">
                You are saving{" "}

                {formatCartPrice(
                summary.totalDiscount,
                )}
            </div>
            )}
        </div>
        </section>
    );
    }

    // ==========================================
    // MAIN ADDRESS PAGE
    // ==========================================

    export function AddressPage({
    title = "Delivery Address",

    description = "Select where you would like your Ruby Watch order delivered.",

    cartHref = "/cart",

    paymentHref = "/checkout/payment",

    showHeader = true,

    showBillingAddress = true,

    showDeliveryInformation = true,

    showDeliveryOptions = true,

    showOrderSummary = true,

    showContinueButton = true,

    showBackButton = true,

    showSecurity = true,

    loading = false,

    disabled = false,

    animated = true,

    onContinue,

    onBack,

    className = "",
    }: AddressPageProps) {
    // ========================================
    // ROUTER
    // ========================================

    const router =
        useRouter();

    // ========================================
    // REDUX STORE
    // ========================================

    const store =
        useAppStore();

    const dispatch =
        useAppDispatch();

    // ========================================
    // AUTHENTICATION
    // ========================================

    const userId =
        useAppSelector(
        (state) =>
            state.auth.user?.id,
        );

    // ========================================
    // CART STATE
    // ========================================

    const items =
        useAppSelector(selectCartItems);

    const cartLoading =
        useAppSelector(
        (state) => state.cart.loading,
        );

    // ========================================
    // ADDRESS STATE
    // ========================================

    const addresses =
        useAppSelector(selectAddresses);

    const currentAddress =
        useAppSelector(
        selectCurrentAddress,
        );

    const selectedAddressId =
        useAppSelector(
        selectSelectedAddressId,
        );

    const addressLoading =
        useAppSelector(
        selectAddressLoading,
        );

    const addressError =
        useAppSelector(
        selectAddressError,
        );

    const addressSuccess =
        useAppSelector(
        selectAddressSuccess,
        );

    // ========================================
    // CHECKOUT STATE
    // ========================================

    const checkoutShippingAddress =
        useAppSelector(
        selectShippingAddress,
        );

    const checkoutBillingAddress =
        useAppSelector(
        selectBillingAddress,
        );

    const sameAsShipping =
        useAppSelector(
        selectSameAsShipping,
        );

    const checkoutPincode =
        useAppSelector(
        selectCheckoutPincode,
        );

    const checkoutSummary =
        useAppSelector(
        (state) =>
            state.checkout.summary,
        );

    const checkoutProcessing =
        useAppSelector(
        (state) =>
            state.checkout.isProcessing,
        );

    const checkoutOrderId =
        useAppSelector(
        (state) =>
            state.checkout.orderId,
        );

    // ========================================
    // LOCAL UI STATE
    // ========================================

    const [
        editor,

        setEditor,
    ] = useState<AddressEditorState | null>(
        null,
    );

    const [
        pageError,

        setPageError,
    ] = useState("");

    const [
        isContinuing,

        setIsContinuing,
    ] = useState(false);

    const continueRequestRef =
        useRef(false);

    // ========================================
    // ANIMATION
    // ========================================

    const prefersReducedMotion =
        useReducedMotion();

    const enableAnimation =
        animated &&
        !prefersReducedMotion;

    // ========================================
    // PAGE STATUS
    // ========================================

    const isEmpty =
        items.length === 0;

    const isLoading =
        loading ||
        addressLoading ||
        cartLoading;

    const isLocked =
        checkoutProcessing ||
        Boolean(checkoutOrderId);

    const isDisabled =
        disabled ||
        isLoading ||
        isContinuing ||
        isLocked;

    // ========================================
    // CART VALIDATION
    // ========================================

    const statistics =
        getCartListStatistics(items);

    const hasUnavailableProducts =
        statistics.hasUnavailableProducts;

    const baseSummary =
        calculateCartSummary(items);

    // ========================================
    // SHIPPING ADDRESS
    // ========================================

    // Use only addresses belonging to
    // the currently authenticated user or guest.

    const shippingAddress =
        addresses.find(
        (address) =>
            address.id ===
            checkoutShippingAddress?.id,
        ) ??
        currentAddress ??
        null;

    // ========================================
    // BILLING ADDRESS
    // ========================================

    const billingAddress =
        sameAsShipping
        ? shippingAddress
        : addresses.find(
            (address) =>
                address.id ===
                checkoutBillingAddress?.id,
            ) ?? null;

    // ========================================
    // SHIPPING PINCODE VALIDATION
    // ========================================

    const shippingPincodeResult =
        shippingAddress
        ? verifyPincode(
            shippingAddress.pincode,
            )
        : null;
const shippingPincodeValid =
    Boolean(
        shippingAddress &&
        /^[1-9]\d{5}$/.test(
            shippingAddress.pincode.trim(),
        ),
    );
    // ========================================
    // SYNCHRONIZE CART SUMMARY
    // ========================================

    useEffect(() => {
        if (
        loading ||
        cartLoading ||
        checkoutProcessing ||
        checkoutOrderId ||
        isContinuing
        ) {
        return;
        }

        const currentState =
        store.getState();

        if (
        currentState.cart.items !== items ||
        currentState.auth.user?.id !== userId ||
        currentState.checkout.isProcessing ||
        currentState.checkout.orderId
        ) {
        return;
        }

        const latestSummary =
        calculateCartSummary(
            currentState.cart.items,
        );

        // Do not overwrite delivery or COD
        // charges using a separate calculation.

        dispatch(
        syncCartSummary({
            totalItems:
            latestSummary.totalProducts,

            totalQuantity:
            latestSummary.totalQuantity,

            subtotal:
            latestSummary.subtotal,

            originalTotal:
            latestSummary.originalTotal,

            items:
            currentState.cart.items,

            userId,
        }),
        );
    }, [
        items,
        userId,
        loading,
        cartLoading,
        checkoutProcessing,
        checkoutOrderId,
        isContinuing,
        store,
        dispatch,
    ]);

    // ========================================
    // SYNCHRONIZE SHIPPING ADDRESS
    // ========================================

    useEffect(() => {
        if (
        isLoading ||
        isLocked ||
        isEmpty ||
        isContinuing
        ) {
        return;
        }

        if (!shippingAddress) {
        // Invalidate a deleted or outdated
        // shipping address's delivery quote.

        if (
            checkoutShippingAddress &&
            checkoutPincode
        ) {
            dispatch(
            setCheckoutPincode(""),
            );
        }

        return;
        }

        // Verify the current Redux owner.

        const currentState =
        store.getState();

        const savedAddress =
        addressService.getAddressById(
            currentState.address.addresses,

            shippingAddress.id,

            currentState.auth.user?.id,
        );

        if (!savedAddress) {
        return;
        }

        if (
        selectedAddressId !== savedAddress.id
        ) {
        dispatch(
            setSelectedAddress({
            id:
                savedAddress.id,

            userId,
            }),
        );
        }

        // Update checkout only when the address
        // snapshot has actually changed.

        if (
        !addressesMatch(
            savedAddress,

            checkoutShippingAddress,
        )
        ) {
        dispatch(
            setShippingAddress(
            savedAddress,
            ),
        );
        }

        if (
        selectCheckoutPincode(
            store.getState(),
        ) !== savedAddress.pincode
        ) {
        dispatch(
            setCheckoutPincode(
            savedAddress.pincode,
            ),
        );
        }
    }, [
        shippingAddress,
        checkoutShippingAddress,
        checkoutPincode,
        selectedAddressId,
        userId,
        isLoading,
        isLocked,
        isEmpty,
        isContinuing,
        store,
        dispatch,
    ]);

    // ========================================
    // SYNCHRONIZE BILLING ADDRESS
    // ========================================

    useEffect(() => {
        if (
        isLoading ||
        isLocked ||
        isContinuing ||
        sameAsShipping ||
        !billingAddress
        ) {
        return;
        }

        if (
        !addressesMatch(
            billingAddress,

            checkoutBillingAddress,
        )
        ) {
        dispatch(
            setBillingAddress(
            billingAddress,
            ),
        );
        }
    }, [
        billingAddress,
        checkoutBillingAddress,
        sameAsShipping,
        isLoading,
        isLocked,
        isContinuing,
        dispatch,
    ]);

    // ========================================
    // DELIVERY CONTEXT READY
    // ========================================

    const deliveryContextReady =
        Boolean(
        shippingAddress &&
        checkoutShippingAddress &&

        addressesMatch(
            shippingAddress,

            checkoutShippingAddress,
        ) &&

        checkoutPincode ===
            shippingAddress.pincode &&

        baseSummaryMatches(
            baseSummary,

            checkoutSummary,
        ),
        );

    // ========================================
    // SHARED DELIVERY HOOK
    // ========================================

    const delivery =
        useCheckoutDelivery({
        enabled:
            !isEmpty &&
            !isLoading &&
            !isLocked &&
            shippingPincodeValid &&
            deliveryContextReady,

        autoCalculate: true,

        watchSettings: true,
        });

    // ========================================
    // DELIVERY STATUS
    // ========================================

    const deliveryConfirmed =
        deliveryContextReady &&
        shippingPincodeValid &&
        delivery.isDeliveryConfirmed;

    const deliveryLoading =
        Boolean(
        shippingAddress &&
        shippingPincodeValid &&
        (
            !deliveryContextReady ||
            delivery.deliveryLoading
        ),
        );

    const deliveryError =
        !shippingAddress
        ? null
        : !shippingPincodeValid
            ? shippingPincodeResult?.message ??
            "Delivery is unavailable for this pincode."
            : delivery.deliveryError;

    // ========================================
    // CLEAR FEEDBACK
    // ========================================

    const clearFeedback = () => {
        setPageError("");

        dispatch(
        clearAddressMessages(),
        );

        dispatch(
        clearCheckoutMessages(),
        );
    };

    // ========================================
    // OPEN ADD ADDRESS FORM
    // ========================================

    const handleAddAddress = (
        purpose: "shipping" | "billing",
    ) => {
        if (isDisabled) {
        return;
        }

        clearFeedback();

        setEditor({
        purpose,

        address: null,
        });
    };

    // ========================================
    // OPEN EDIT ADDRESS FORM
    // ========================================

    const handleEditAddress = (
        address: Address,

        purpose: "shipping" | "billing",
    ) => {
        if (isDisabled) {
        return;
        }

        clearFeedback();

        setEditor({
        purpose,

        address,
        });
    };

    // ========================================
    // CLOSE ADDRESS FORM
    // ========================================

    const handleCloseEditor = () => {
        setEditor(null);

        clearFeedback();
    };

    // ========================================
    // SELECT SHIPPING ADDRESS
    // ========================================

    const handleSelectShipping = (
        address: Address,
    ): AddressActionResult => {
        if (isDisabled) {
        return {
            success: false,

            message:
            "Please wait for the current operation.",
        };
        }

        const currentState =
        store.getState();

        const savedAddress =
        addressService.getAddressById(
            currentState.address.addresses,

            address.id,

            currentState.auth.user?.id,
        );

        if (!savedAddress) {
        return {
            success: false,

            message:
            "Address not found.",
        };
        }

        if (
        !isCompleteAddress(
            savedAddress,
        )
        ) {
        return {
            success: false,

            message:
            "Please complete the address details.",
        };
        }

        const pincodeResult =
        verifyPincode(
            savedAddress.pincode,
        );

        if (!pincodeResult.isServiceable) {
        return {
            success: false,

            message:
            pincodeResult.message,
        };
        }

        clearFeedback();

        dispatch(
        setSelectedAddress({
            id:
            savedAddress.id,

            userId:
            currentState.auth.user?.id,
        }),
        );

        if (
        store.getState().address.error
        ) {
        return {
            success: false,

            message:
            store.getState().address.error ??
            "Unable to select address.",
        };
        }

        dispatch(
        setShippingAddress(
            savedAddress,
        ),
        );

        const updatedState =
        store.getState();

        if (
        updatedState.checkout.shippingAddress?.id !==
            savedAddress.id
        ) {
        return {
            success: false,

            message:
            "Unable to update shipping address.",
        };
        }

        return {
        success: true,
        };
    };

    // ========================================
    // SELECT BILLING ADDRESS
    // ========================================

    const handleSelectBilling = (
        address: Address,
    ): AddressActionResult => {
        if (isDisabled) {
        return {
            success: false,

            message:
            "Please wait and try again.",
        };
        }

        const currentState =
        store.getState();

        const savedAddress =
        addressService.getAddressById(
            currentState.address.addresses,

            address.id,

            currentState.auth.user?.id,
        );

        if (
        !savedAddress ||
        !isCompleteAddress(savedAddress)
        ) {
        return {
            success: false,

            message:
            "Please select a valid billing address.",
        };
        }

        clearFeedback();

        dispatch(
        setBillingAddress(
            savedAddress,
        ),
        );

        return (
        store.getState().checkout.billingAddress?.id ===
            savedAddress.id
            ? {
                success: true,
            }
            : {
                success: false,

                message:
                "Unable to select billing address.",
            }
        );
    };

    // ========================================
    // SAME AS SHIPPING
    // ========================================

    const handleSameAsShipping = (
        checked: boolean,
    ) => {
        if (isDisabled) {
        return;
        }

        clearFeedback();

        dispatch(
        setSameAsShipping(
            checked,
        ),
        );
    };

    // ========================================
    // SAVE ADDRESS
    // ========================================

    const handleSaveAddress = (
        payload: CreateAddressPayload,
    ): AddressActionResult => {
        if (isDisabled) {
        return {
            success: false,

            message:
            "Please wait and try again.",
        };
        }

        const currentState =
        store.getState();

        const currentUserId =
        currentState.auth.user?.id;

        if (
        currentUserId !== userId
        ) {
        return {
            success: false,

            message:
            "Your account session has changed.",
        };
        }

        const activeEditor =
        editor ?? {
            purpose: "shipping",

            address: null,
        };

        clearFeedback();

        let savedAddressId:
        string | null = null;

        // ======================================
        // EDIT EXISTING ADDRESS
        // ======================================

        if (activeEditor.address) {
        savedAddressId =
            activeEditor.address.id;

        dispatch(
            updateAddress({
            id:
                savedAddressId,

            userId:
                currentUserId,

            data: {
                fullName:
                payload.fullName,

                phone:
                payload.phone,

                alternatePhone:
                payload.alternatePhone ?? "",

                addressLine1:
                payload.addressLine1,

                addressLine2:
                payload.addressLine2 ?? "",

                landmark:
                payload.landmark ?? "",

                city:
                payload.city,

                state:
                payload.state,

                pincode:
                payload.pincode,

                country:
                payload.country ?? "India",

                type:
                payload.type,

                isDefault:
                payload.isDefault,
            },
            }),
        );
        } else {
        // ====================================
        // CREATE NEW ADDRESS
        // ====================================

        dispatch(
            addAddress({
            ...payload,

            userId:
                currentUserId,
            }),
        );

        savedAddressId =
            store.getState().address
            .selectedAddressId;
        }

        // ======================================
        // VERIFY REDUX ADDRESS
        // ======================================

        const updatedState =
        store.getState();

        if (
        updatedState.address.error ||
        !savedAddressId
        ) {
        return {
            success: false,

            message:
            updatedState.address.error ??
            "Unable to save address.",
        };
        }

        const savedAddress =
        addressService.getAddressById(
            updatedState.address.addresses,

            savedAddressId,

            currentUserId,
        );

        if (!savedAddress) {
        return {
            success: false,

            message:
            "Saved address could not be found.",
        };
        }

        // ======================================
        // CHECKOUT SHIPPING SYNCHRONIZATION
        // ======================================

        if (
        activeEditor.purpose === "shipping" ||

        checkoutShippingAddress?.id ===
            savedAddress.id
        ) {
        const pincodeResult =
            verifyPincode(
            savedAddress.pincode,
            );

        if (pincodeResult.isServiceable) {
            dispatch(
            setSelectedAddress({
                id:
                savedAddress.id,

                userId:
                currentUserId,
            }),
            );

            dispatch(
            setShippingAddress(
                savedAddress,
            ),
            );
        } else {
            // Prevent an updated, unserviceable
            // address from retaining an old quote.

            if (
            checkoutShippingAddress?.id ===
                savedAddress.id
            ) {
            dispatch(
                setCheckoutPincode(""),
            );
            }

            setPageError(
            pincodeResult.message,
            );
        }
        }

        // ======================================
        // CHECKOUT BILLING SYNCHRONIZATION
        // ======================================

        if (
        activeEditor.purpose === "billing" ||

        (
            !sameAsShipping &&
            checkoutBillingAddress?.id ===
            savedAddress.id
        )
        ) {
        dispatch(
            setBillingAddress(
            savedAddress,
            ),
        );

        // Creating a billing address should not
        // accidentally select it for shipping.

        if (
            activeEditor.purpose === "billing" &&
            shippingAddress &&
            shippingAddress.id !==
            savedAddress.id
        ) {
            dispatch(
            setSelectedAddress({
                id:
                shippingAddress.id,

                userId:
                currentUserId,
            }),
            );
        }
        }

        setEditor(null);

        return {
        success: true,

        message:
            "Address saved successfully.",
        };
    };

    // ========================================
    // REMOVE ADDRESS
    // ========================================

    const handleDeleteAddress = (
        address: Address,
    ): AddressActionResult => {
        if (isDisabled) {
        return {
            success: false,

            message:
            "Please wait and try again.",
        };
        }

        const currentState =
        store.getState();

        const currentUserId =
        currentState.auth.user?.id;

        clearFeedback();

        dispatch(
        deleteAddress({
            id:
            address.id,

            userId:
            currentUserId,
        }),
        );

        const updatedState =
        store.getState();

        if (
        updatedState.address.error
        ) {
        return {
            success: false,

            message:
            updatedState.address.error,
        };
        }

        // ======================================
        // DELETED SHIPPING ADDRESS
        // ======================================

        if (
        checkoutShippingAddress?.id ===
            address.id
        ) {
        const replacement =
            addressService.getDefaultAddress(
            updatedState.address.addresses,

            currentUserId,
            );

        if (
            replacement &&
            verifyPincode(
            replacement.pincode,
            ).isServiceable
        ) {
            dispatch(
            setSelectedAddress({
                id:
                replacement.id,

                userId:
                currentUserId,
            }),
            );

            dispatch(
            setShippingAddress(
                replacement,
            ),
            );
        } else {
            dispatch(
            setCheckoutPincode(""),
            );
        }
        }

        // ======================================
        // DELETED BILLING ADDRESS
        // ======================================

        if (
        !sameAsShipping &&
        checkoutBillingAddress?.id ===
            address.id
        ) {
        dispatch(
            setSameAsShipping(false),
        );
        }

        // Close the editor if its address
        // was just deleted.

        if (
        editor?.address?.id ===
            address.id
        ) {
        setEditor(null);
        }

        return {
        success: true,

        message:
            "Address removed successfully.",
        };
    };

    // ========================================
    // SET DEFAULT ADDRESS
    // ========================================

    const handleSetDefaultAddress = (
        address: Address,
    ): AddressActionResult => {
        if (isDisabled) {
        return {
            success: false,

            message:
            "Please wait and try again.",
        };
        }

        clearFeedback();

        dispatch(
        setDefaultAddress({
            id:
            address.id,

            userId:
            store.getState().auth.user?.id,
        }),
        );

        const updatedState =
        store.getState();

        if (
        updatedState.address.error
        ) {
        return {
            success: false,

            message:
            updatedState.address.error,
        };
        }

        return {
        success: true,

        message:
            "Default address updated.",
        };
    };

    // ========================================
    // SELECT DELIVERY METHOD
    // ========================================

    const handleDeliveryMethodChange = (
        method: DeliveryMethod,
    ) => {
        if (
        isDisabled ||
        !shippingAddress ||
        !shippingPincodeValid
        ) {
        return;
        }

        const availableOption =
        delivery.availableMethods.find(
            (option) =>
            option.id === method &&
            option.isAvailable,
        );

        if (!availableOption) {
        setPageError(
            "This delivery method is unavailable.",
        );

        return;
        }

        clearFeedback();

        delivery.setDeliveryMethod(
        method,
        );
    };

    // ========================================
    // RETRY DELIVERY
    // ========================================

    const handleRetryDelivery =
        async () => {
        if (
            isDisabled ||
            !deliveryContextReady ||
            !shippingPincodeValid
        ) {
            return;
        }

        clearFeedback();

        try {
            await requestCheckoutDeliveryQuote(
            store,

            {
                force: true,
            },
            );
        } catch (error) {
            setPageError(
            error instanceof Error
                ? error.message
                : "Unable to refresh delivery.",
            );
        }
        };

    // ========================================
    // CHECKOUT VALIDATION
    // ========================================

    const canContinue =
        !isEmpty &&
        !isDisabled &&
        !hasUnavailableProducts &&
        !editor &&

        isCompleteAddress(
        shippingAddress,
        ) &&

        isCompleteAddress(
        billingAddress,
        ) &&

        shippingPincodeValid &&

        deliveryConfirmed &&

        !deliveryLoading;

    // ========================================
    // DISABLED REASON
    // ========================================

    const continueDisabledReason =
        isLocked
        ? "Your checkout is currently locked."

        : isEmpty
            ? "Your cart is empty."

            : hasUnavailableProducts
            ? "Please update unavailable products in your cart."

            : editor
                ? "Please save or cancel the address form."

                : !shippingAddress
                ? "Please add or select a shipping address."

                : !isCompleteAddress(
                    shippingAddress,
                    )
                    ? "Please complete your shipping address."

                    : !billingAddress
                    ? "Please select a billing address."

                    : !isCompleteAddress(
                        billingAddress,
                        )
                        ? "Please complete your billing address."

                        : deliveryLoading
                        ? "Verifying delivery availability."

                        : deliveryError
                            ? deliveryError

                            : !deliveryConfirmed
                            ? "Delivery must be confirmed before continuing."

                            : "";

    // ========================================
    // CONTINUE TO PAYMENT
    // ========================================

    const handleContinue =
        async () => {
        if (
            continueRequestRef.current ||
            !canContinue
        ) {
            return;
        }

        clearFeedback();

        const currentState =
            store.getState();

        const currentUserId =
            currentState.auth.user?.id;

        const currentItems =
            currentState.cart.items;

        if (
            currentState.cart.loading ||
            currentState.checkout.isProcessing ||
            currentState.checkout.orderId
        ) {
            setPageError(
            "Your checkout is currently updating.",
            );

            return;
        }

        // ====================================
        // VALIDATE CURRENT CART
        // ====================================

        if (
            !currentItems.length ||
            getCartListStatistics(
            currentItems,
            ).hasUnavailableProducts ||

            currentItems.some(
            (item) =>
                !Number.isSafeInteger(
                item.quantity,
                ) ||
                item.quantity <= 0,
            )
        ) {
            setPageError(
            "Please review your cart before continuing.",
            );

            return;
        }

        // ====================================
        // VERIFY SAVED SHIPPING ADDRESS
        // ====================================

        const latestShippingAddress =
            currentState.checkout.shippingAddress;

        if (!latestShippingAddress) {
            setPageError(
            "Please select a shipping address.",
            );

            return;
        }

        const savedShippingAddress =
            addressService.getAddressById(
            currentState.address.addresses,

            latestShippingAddress.id,

            currentUserId,
            );

        // ====================================
        // VERIFY SAVED BILLING ADDRESS
        // ====================================

        const savedBillingAddress =
            currentState.checkout.sameAsShipping
            ? savedShippingAddress
            : currentState.checkout.billingAddress
                ? addressService.getAddressById(
                    currentState.address.addresses,

                    currentState.checkout.billingAddress.id,

                    currentUserId,
                )
                : null;

        if (
            !savedShippingAddress ||
            !savedBillingAddress ||

            !isCompleteAddress(
            savedShippingAddress,
            ) ||

            !isCompleteAddress(
            savedBillingAddress,
            )
        ) {
            setPageError(
            "Please select valid shipping and billing addresses.",
            );

            return;
        }

        if (
            !addressesMatch(
            savedShippingAddress,

            currentState.checkout.shippingAddress,
            ) ||

            !addressesMatch(
            savedBillingAddress,

            currentState.checkout.billingAddress,
            )
        ) {
            setPageError(
            "Your address details changed. Please review them before continuing.",
            );

            return;
        }

        continueRequestRef.current = true;

        setIsContinuing(true);

        try {
            // ==================================
            // REVALIDATE PINCODE
            // ==================================

            const pincodeResult =
            await checkPincode(
                savedShippingAddress.pincode,
            );

            if (
            !pincodeResult.isServiceable
            ) {
            setPageError(
                pincodeResult.message,
            );

            return;
            }

            // ==================================
            // PREVENT STALE CART OR ADDRESS
            // ==================================

            const beforeQuote =
            store.getState();

            if (
            beforeQuote.cart.items !== currentItems ||

            beforeQuote.auth.user?.id !==
                currentUserId ||

            beforeQuote.checkout.isProcessing ||

            beforeQuote.checkout.orderId ||

            !addressesMatch(
                beforeQuote.checkout.shippingAddress,

                savedShippingAddress,
            ) ||

            !addressesMatch(
                beforeQuote.checkout.billingAddress,

                savedBillingAddress,
            )
            ) {
            setPageError(
                "Your cart or address changed. Please review the updated details.",
            );

            return;
            }

            // ==================================
            // SYNCHRONIZE LATEST CART
            // ==================================

            const latestSummary =
            calculateCartSummary(
                currentItems,
            );

            dispatch(
            syncCartSummary({
                totalItems:
                latestSummary.totalProducts,

                totalQuantity:
                latestSummary.totalQuantity,

                subtotal:
                latestSummary.subtotal,

                originalTotal:
                latestSummary.originalTotal,

                items:
                currentItems,

                userId:
                currentUserId,
            }),
            );

            if (
            store.getState().checkout.error
            ) {
            setPageError(
                store.getState().checkout.error ??
                "Unable to synchronize your cart.",
            );

            return;
            }

            const requestState =
            store.getState();

            const requestedPaymentMethod =
            requestState.checkout.paymentMethod;

            const requestedMethod =
            requestState.checkout.delivery?.selectedMethod ??
            null;

            // ==================================
            // FRESH DELIVERY QUOTE
            // ==================================

            await requestCheckoutDeliveryQuote(
            store,

            {
                force: true,
            },
            );

            const latestState =
            store.getState();

            // ==================================
            // VERIFY CURRENT DELIVERABLE ADDRESS
            // ==================================

            const latestShipping =
            addressService.getAddressById(
                latestState.address.addresses,

                savedShippingAddress.id,

                latestState.auth.user?.id,
            );

            const latestBilling =
            addressService.getAddressById(
                latestState.address.addresses,

                savedBillingAddress.id,

                latestState.auth.user?.id,
            );

            if (
            latestState.cart.items !== currentItems ||

            latestState.cart.loading ||

            latestState.checkout.isProcessing ||

            latestState.checkout.orderId ||

            latestState.auth.user?.id !==
                currentUserId ||

            !addressesMatch(
                latestShipping,

                savedShippingAddress,
            ) ||

            !addressesMatch(
                latestBilling,

                savedBillingAddress,
            ) ||

            !addressesMatch(
                latestState.checkout.shippingAddress,

                savedShippingAddress,
            ) ||

            !addressesMatch(
                latestState.checkout.billingAddress,

                savedBillingAddress,
            ) ||

            latestState.checkout.paymentMethod !==
                requestedPaymentMethod ||

            (
                requestedMethod !== null &&
                latestState.checkout.delivery?.selectedMethod !==
                requestedMethod
            )
            ) {
            setPageError(
                "Your checkout changed during delivery verification. Please try again.",
            );

            return;
            }

            // ==================================
            // VALIDATE DELIVERY QUOTE RESULT
            // ==================================

            const deliveryResult =
            selectCheckoutDeliveryResult(
                latestState,
            );

            const isConfirmed =
            selectIsCheckoutDeliveryConfirmed(
                latestState,
            );

            if (
            !deliveryResult?.success ||

            deliveryResult.status !== "available" ||

            !deliveryResult.pincodeVerified ||

            deliveryResult.pincode !==
                savedShippingAddress.pincode ||

            deliveryResult.totalAmount === null ||

            !isConfirmed
            ) {
            setPageError(
                selectCheckoutDeliveryError(
                latestState,
                ) ??
                deliveryResult?.message ??
                "Unable to confirm delivery availability.",
            );

            return;
            }

            // ==================================
            // VERIFY FINAL ORDER TOTAL
            // ==================================

            const verifiedSummary =
            latestState.checkout.summary;

            if (
            !amountsMatch(
                deliveryResult.totalAmount,

                verifiedSummary.totalAmount,
            ) ||

            !amountsMatch(
                checkoutSummary.totalAmount,

                verifiedSummary.totalAmount,
            )
            ) {
            setPageError(
                "Your order total has changed. Please review the latest amount before continuing.",
            );

            return;
            }

            // ==================================
            // COMPLETE CHECKOUT ADDRESS STEP
            // ==================================

            if (
            latestState.checkout.currentStep !==
                "address"
            ) {
            dispatch(
                setCheckoutStep("address"),
            );
            }

            dispatch(
            nextCheckoutStep(),
            );

            const updatedCheckout =
            store.getState().checkout;

            if (
            updatedCheckout.error ||

            updatedCheckout.currentStep !==
                "payment"
            ) {
            setPageError(
                updatedCheckout.error ??
                "Unable to continue to payment.",
            );

            return;
            }

            // ==================================
            // NAVIGATE TO PAYMENT
            // ==================================

            if (onContinue) {
            await onContinue();
            } else {
            router.push(
                paymentHref,
            );
            }
        } catch (error) {
            setPageError(
            error instanceof Error
                ? error.message
                : "Unable to proceed to payment.",
            );
        } finally {
            continueRequestRef.current = false;

            setIsContinuing(false);
        }
        };

    // ========================================
    // BACK TO CART
    // ========================================

    const handleBack = () => {
        if (isContinuing) {
        return;
        }

        if (onBack) {
        onBack();

        return;
        }

        router.push(cartHref);
    };

    // ========================================
    // ACTIVE FEEDBACK
    // ========================================

    const activeError =
        pageError ||
        addressError ||
        "";

    // ========================================
    // DEFAULT NEW ADDRESS EDITOR
    // ========================================

    const activeEditor =
        editor ??
        (
        addresses.length === 0
            ? {
                purpose: "shipping" as const,

                address: null,
            }
            : null
        );

    // ========================================
    // LOADING SCREEN
    // ========================================

    if (
        isLoading &&
        addresses.length === 0
    ) {
        return (
        <AddressPageSkeleton />
        );
    }

    // ========================================
    // PAGE RENDER
    // ========================================

    return (
        <main
        aria-busy={
            isLoading ||
            isContinuing
        }

        className={[
            "min-h-screen bg-[#F5F1EC]",

            className,
        ].filter(Boolean).join(" ")}
        >
        <div className="mx-auto max-w-[1440px] px-4 py-5 sm:px-6 lg:px-8 lg:py-8">

            {/* =================================
                BACK NAVIGATION
            ================================= */}

            {showBackButton && (
            <button
                type="button"

                disabled={
                isContinuing
                }

                onClick={handleBack}

                className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-[#800020] hover:underline disabled:opacity-50"
            >
                <ArrowLeft
                size={17}

                aria-hidden="true"
                />

                Back to Cart
            </button>
            )}

            {/* =================================
                PAGE HEADER
            ================================= */}

            {showHeader && (
            <AddressPageHeader
                title={title}

                description={description}
            />
            )}

            {/* =================================
                FEEDBACK
            ================================= */}

            <AddressFeedback
            message={activeError}

            variant="error"

            onDismiss={clearFeedback}
            />

            {!activeError &&
            addressSuccess && (
                <AddressFeedback
                message={
                    addressSuccess
                }

                onDismiss={
                    clearFeedback
                }
                />
            )}

            {/* =================================
                EMPTY CART
            ================================= */}

            {isEmpty ? (
            <EmptyCheckoutAddress
                cartHref={cartHref}
            />
            ) : (
            <div
                className={[
                "grid grid-cols-1 items-start gap-6",

                showOrderSummary
                    ? "lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_400px]"
                    : "",
                ].join(" ")}
            >

                {/* =============================
                    LEFT SIDE
                ============================= */}

                <motion.div
                initial={
                    enableAnimation
                    ? {
                        opacity: 0,
                        y: 8,
                        }
                    : false
                }

                animate={{
                    opacity: 1,
                    y: 0,
                }}

                className="min-w-0 space-y-6"
                >

                {/* =========================
                    SHIPPING ADDRESSES
                ========================= */}

                <section className="rounded-xl border border-[#DED9D3] bg-white p-4 sm:p-5">
                    <AddressSectionHeader
                    title="Shipping Address"

                    description="Select your delivery address."

                    actionLabel={
                        addresses.length > 0
                        ? "Add New Address"
                        : undefined
                    }

                    disabled={isDisabled}

                    onAction={() =>
                        handleAddAddress(
                        "shipping",
                        )
                    }
                    />

                    {addresses.length > 0 ? (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {addresses.map(
                        (address) => {
                            const pincodeResult =
                            verifyPincode(
                                address.pincode,
                            );

                            return (
                            <AddressCard
                                key={address.id}

                                address={address}

                                purpose="shipping"

                                selected={
                                shippingAddress?.id ===
                                    address.id
                                }

                                deliveryStatus={
                                pincodeResult.status
                                }

                                deliveryMessage={
                                pincodeResult.message
                                }

                                requireServiceablePincode={
                                true
                                }

                                disabled={
                                isDisabled ||
                                Boolean(editor)
                                }

                                animated={
                                enableAnimation
                                }

                                onSelect={
                                handleSelectShipping
                                }

                                onEdit={(selectedAddress) =>
                                handleEditAddress(
                                    selectedAddress,

                                    "shipping",
                                )
                                }

                                onDelete={
                                handleDeleteAddress
                                }

                                onSetDefault={
                                handleSetDefaultAddress
                                }
                            />
                            );
                        },
                        )}
                    </div>
                    ) : (
                    <div className="flex items-start gap-3 rounded-lg bg-[#F5F1EC] p-4 text-sm text-gray-600">
                        <MapPin
                        size={18}

                        aria-hidden="true"

                        className="shrink-0 text-[#800020]"
                        />

                        No saved addresses. Add your first delivery address below.
                    </div>
                    )}
                </section>

                {/* =========================
                    ADDRESS EDITOR
                ========================= */}

                <AnimatePresence
                    initial={false}
                >
                    {activeEditor && (
                    <motion.div
                        key={[
                        userId ?? "guest",

                        activeEditor.purpose,

                        activeEditor.address?.id ??
                        "new",
                        ].join(":")}

                        initial={
                        enableAnimation
                            ? {
                                opacity: 0,
                                y: 6,
                            }
                            : false
                        }

                        animate={{
                        opacity: 1,
                        y: 0,
                        }}

                        exit={{
                        opacity: 0,
                        }}
                    >
                        <AddressForm
                        address={
                            activeEditor.address
                        }

                        userId={userId}

                        purpose={
                            activeEditor.purpose
                        }

                        initialValues={
                            !activeEditor.address &&
                            activeEditor.purpose ===
                            "shipping"
                            ? {
                                pincode:
                                    checkoutShippingAddress
                                    ? ""
                                    : checkoutPincode,
                                }
                            : undefined
                        }

                        mode={
                            activeEditor.address
                            ? "edit"
                            : "create"
                        }

                        autoVerifyPincode={
                            activeEditor.purpose ===
                            "shipping"
                        }

                        requireServiceablePincode={
                            activeEditor.purpose ===
                            "shipping"
                        }

                        autoFillCityState={true}

                        onVerifyPincode={
                            verifyAddressPincode
                        }

                        onSubmit={
                            handleSaveAddress
                        }

                        onCancel={
                            addresses.length > 0
                            ? handleCloseEditor
                            : undefined
                        }

                        loading={
                            addressLoading
                        }

                        disabled={
                            isLocked ||
                            isContinuing ||
                            disabled
                        }

                        error={
                            addressError
                        }

                        animated={
                            enableAnimation
                        }
                        />
                    </motion.div>
                    )}
                </AnimatePresence>

                {/* =========================
                    BILLING ADDRESS
                ========================= */}

                {showBillingAddress &&
                    shippingAddress && (
                    <section className="rounded-xl border border-[#DED9D3] bg-white p-4 sm:p-5">
                        <AddressSectionHeader
                        title="Billing Address"

                        description="Choose the address for your order invoice."
                        />

                        {/* Same as shipping */}

                        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#DED9D3] bg-[#F5F1EC]/50 p-4">
                        <input
                            type="checkbox"

                            checked={
                            sameAsShipping
                            }

                            disabled={
                            isDisabled
                            }

                            onChange={(event) =>
                            handleSameAsShipping(
                                event.target.checked,
                            )
                            }

                            className="mt-0.5 h-4 w-4 accent-[#800020]"
                        />

                        <div>
                            <p className="text-sm font-semibold text-[#171717]">
                            Same as shipping address
                            </p>

                            <p className="mt-1 text-xs text-gray-500">
                            Use the selected delivery address for billing.
                            </p>
                        </div>
                        </label>

                        {/* Billing address preview */}

                        {sameAsShipping &&
                        billingAddress && (
                            <div className="mt-4 rounded-lg border border-green-200 bg-green-50 p-4">
                            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-green-700">
                                <CheckCircle2 size={15} />

                                Billing address selected
                            </div>

                            <p className="text-sm font-semibold text-[#171717]">
                                {billingAddress.fullName}
                            </p>

                            <p className="mt-1 text-xs leading-relaxed text-gray-600">
                                {formatFullAddress(
                                billingAddress,
                                )}
                            </p>
                            </div>
                        )}

                        {/* Separate billing address */}

                        {!sameAsShipping && (
                        <div className="mt-5 space-y-4">
                            <AddressSectionHeader
                            title="Select Billing Address"

                            actionLabel="Add Billing Address"

                            disabled={
                                isDisabled ||
                                Boolean(editor)
                            }

                            onAction={() =>
                                handleAddAddress(
                                "billing",
                                )
                            }
                            />

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            {addresses.map(
                                (address) => (
                                <AddressCard
                                    key={address.id}

                                    address={
                                    address
                                    }

                                    variant="compact"

                                    purpose="billing"

                                    selected={
                                    billingAddress?.id ===
                                        address.id
                                    }

                                    showDeliveryStatus={
                                    false
                                    }

                                    showDelete={
                                    false
                                    }

                                    showSetDefault={
                                    false
                                    }

                                    disabled={
                                    isDisabled ||
                                    Boolean(editor)
                                    }

                                    animated={
                                    enableAnimation
                                    }

                                    onSelect={
                                    handleSelectBilling
                                    }

                                    onEdit={(selectedAddress) =>
                                    handleEditAddress(
                                        selectedAddress,

                                        "billing",
                                    )
                                    }
                                />
                                ),
                            )}
                            </div>
                        </div>
                        )}
                    </section>
                    )}

                {/* =========================
                    DELIVERY INFORMATION
                ========================= */}

                {showDeliveryInformation &&
                    shippingAddress && (
                    <section className="rounded-xl border border-[#DED9D3] bg-white p-4 sm:p-5">
                        <div className="mb-4 flex items-center gap-2.5">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#800020]/5 text-[#800020]">
                            <Truck size={21} />
                        </div>

                        <div>
                            <h2 className="font-serif text-xl font-semibold text-[#171717]">
                            Delivery Information
                            </h2>

                            <p className="mt-0.5 text-xs text-gray-500">
                            Pincode: {shippingAddress.pincode}
                            </p>
                        </div>
                        </div>

                        {/* Delivery loading */}

                        {deliveryLoading && (
                        <div
                            role="status"

                            className="flex items-center gap-2 rounded-lg bg-[#F5F1EC] p-3 text-xs font-medium text-[#800020]"
                        >
                            <Loader2
                            size={16}

                            className="animate-spin motion-reduce:animate-none"
                            />

                            Checking delivery availability...
                        </div>
                        )}

                        {/* Delivery error */}

                        {!deliveryLoading &&
                        deliveryError && (
                            <div
                            role="alert"

                            className="rounded-lg border border-amber-200 bg-amber-50 p-4"
                            >
                            <div className="flex items-start gap-2 text-xs text-amber-800">
                                <AlertCircle
                                size={17}

                                className="shrink-0"
                                />

                                {deliveryError}
                            </div>

                            {shippingPincodeValid && (
                                <button
                                type="button"

                                disabled={isDisabled}

                                onClick={() => {
                                    void handleRetryDelivery();
                                }}

                                className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-[#800020] underline disabled:opacity-50"
                                >
                                <RefreshCw size={14} />

                                Retry Delivery
                                </button>
                            )}
                            </div>
                        )}

                        {/* Confirmed location */}

                        {deliveryConfirmed && (
                        <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-xs text-green-700">
                            <div className="flex items-center gap-2 font-semibold">
                            <CheckCircle2 size={16} />

                            Delivery available
                            </div>

                            <p className="mt-1">
                            {shippingAddress.city},{" "}

                            {shippingAddress.state}
                            </p>
                        </div>
                        )}

                        {/* =====================
                            DELIVERY METHODS
                        ===================== */}

                        {showDeliveryOptions &&
                        deliveryContextReady &&
                        delivery.availableMethods.length > 0 && (
                            <fieldset
                            disabled={
                                isDisabled ||
                                deliveryLoading
                            }

                            className="mt-4 space-y-3"
                            >
                            <legend className="mb-3 text-sm font-semibold text-[#171717]">
                                Delivery Method
                            </legend>

                            {delivery.availableMethods.map(
                                (option) => {
                                const selected =
                                    delivery.selectedMethod ===
                                    option.id;

                                return (
                                    <label
                                    key={option.id}

                                    className={[
                                        "flex items-start gap-3",
                                        "rounded-xl border p-4",
                                        "transition-colors",

                                        selected
                                        ? "border-[#800020] bg-[#800020]/5"
                                        : "border-[#DED9D3]",

                                        option.isAvailable
                                        ? "cursor-pointer"
                                        : "cursor-not-allowed opacity-50",
                                    ].join(" ")}
                                    >
                                    <input
                                        type="radio"

                                        name="checkout-delivery-method"

                                        checked={
                                        selected
                                        }

                                        disabled={
                                        isDisabled ||
                                        deliveryLoading ||
                                        !option.isAvailable
                                        }

                                        onChange={() =>
                                        handleDeliveryMethodChange(
                                            option.id,
                                        )
                                        }

                                        className="mt-0.5 h-4 w-4 accent-[#800020]"
                                    />

                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm font-semibold text-[#171717]">
                                        {option.name}
                                        </p>

                                        <p className="mt-1 text-xs text-gray-500">
                                        {option.isAvailable
                                            ? option.estimatedDelivery?.label ??
                                            "Delivery available"
                                            : "Currently unavailable"}
                                        </p>
                                    </div>

                                    <span className="shrink-0 text-xs font-semibold text-[#800020]">
                                        {option.deliveryCharge === null
                                        ? "—"
                                        : option.isFreeDelivery
                                            ? "FREE"
                                            : formatCartPrice(
                                                option.deliveryCharge,
                                            )}
                                    </span>
                                    </label>
                                );
                                },
                            )}
                            </fieldset>
                        )}

                        {/* Estimated arrival */}

                        {deliveryConfirmed &&
                        delivery.estimatedDelivery && (
                            <div className="mt-4 rounded-lg bg-[#F5F1EC] p-3">
                            <p className="text-xs font-semibold text-[#171717]">
                                Estimated Delivery
                            </p>

                            <p className="mt-1 text-sm font-medium text-[#800020]">
                                {delivery.estimatedDelivery.label}
                            </p>
                            </div>
                        )}

                        {/* COD availability */}

                        {deliveryConfirmed && (
                        <div className="mt-3 flex items-center gap-2 text-xs text-gray-600">
                            <CreditCard
                            size={16}

                            className="text-[#800020]"
                            />

                            {delivery.cashOnDeliveryAvailable
                            ? "Cash on delivery is available."
                            : "Cash on delivery is unavailable."}
                        </div>
                        )}
                    </section>
                    )}
                </motion.div>

                {/* =============================
                    RIGHT SIDE
                ============================= */}

                <aside className="min-w-0 space-y-4 lg:sticky lg:top-28">

                {/* Selected shipping address */}

                {shippingAddress && (
                    <section className="rounded-xl border border-[#DED9D3] bg-white p-4">
                    <div className="mb-3 flex items-center gap-2 text-[#800020]">
                        <MapPin size={18} />

                        <h3 className="text-sm font-semibold">
                        Deliver To
                        </h3>
                    </div>

                    <p className="text-sm font-semibold text-[#171717]">
                        {shippingAddress.fullName}
                    </p>

                    <p className="mt-1 text-xs leading-relaxed text-gray-600">
                        {formatFullAddress(
                        shippingAddress,
                        )}
                    </p>

                    <p className="mt-2 text-xs font-medium text-gray-600">
                        {formatAddressPhone(
                        shippingAddress.phone,
                        )}
                    </p>
                    </section>
                )}

                {/* Order summary */}

                {showOrderSummary && (
                    <AddressOrderSummary
                    summary={
                        checkoutSummary
                    }

                    deliveryConfirmed={
                        deliveryConfirmed
                    }

                    deliveryLoading={
                        deliveryLoading
                    }
                    />
                )}

                {/* =========================
                    CONTINUE TO PAYMENT
                ========================= */}

                {showContinueButton && (
                    <section className="rounded-xl border border-[#DED9D3] bg-white p-4">
                    {!canContinue &&
                        continueDisabledReason && (
                        <div
                            role="status"

                            className="mb-4 flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-xs leading-relaxed text-amber-800"
                        >
                            <AlertCircle
                            size={16}

                            className="shrink-0"
                            />

                            {continueDisabledReason}
                        </div>
                        )}

                    <button
                        type="button"

                        disabled={!canContinue}

                        aria-busy={
                        isContinuing
                        }

                        onClick={() => {
                        void handleContinue();
                        }}

                        className="group flex w-full items-center justify-center gap-2 rounded-lg bg-[#800020] px-4 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#590016] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A64E] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400"
                    >
                        {isContinuing ? (
                        <Loader2
                            size={17}

                            className="animate-spin motion-reduce:animate-none"
                        />
                        ) : (
                        <CreditCard size={17} />
                        )}

                        {isContinuing
                        ? "Please Wait..."
                        : "Continue to Payment"}

                        {!isContinuing && (
                        <ArrowRight
                            size={18}

                            className="transition-transform group-hover:translate-x-1 motion-reduce:transform-none"
                        />
                        )}
                    </button>
                    </section>
                )}

                {/* Security information */}

                {showSecurity && (
                    <section className="flex items-start gap-3 rounded-xl border border-[#DED9D3] bg-white p-4">
                    <ShieldCheck
                        size={22}

                        className="shrink-0 text-[#800020]"
                    />

                    <div>
                        <p className="text-sm font-semibold text-[#171717]">
                        Secure Checkout
                        </p>

                        <p className="mt-1 text-xs leading-relaxed text-gray-500">
                        Review your delivery details and payment method before submitting your order.
                        </p>
                    </div>
                    </section>
                )}
                </aside>
            </div>
            )}
        </div>
        </main>
    );
    }

    // ==========================================
    // DEFAULT EXPORT
    // ==========================================

    export default AddressPage;