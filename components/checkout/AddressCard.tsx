"use client";

import {
  useId,
  useRef,
  useState,
} from "react";

import {
  Home,
  BriefcaseBusiness,
  MapPin,
  Phone,
  Pencil,
  Trash2,
  Star,
  Check,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShieldCheck,
  X,
} from "lucide-react";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";

import type {
  Address,
  AddressType,
} from "@/types/address";

// ==========================================
// RUBY WATCH — ADDRESS CARD
// ==========================================

// ==========================================
// ADDRESS CARD TYPES
// ==========================================

export type AddressCardVariant =
  | "default"
  | "compact";

export type AddressCardPurpose =
  | "shipping"
  | "billing"
  | "account";

export type AddressDeliveryStatus =
  | "not-checked"
  | "checking"
  | "serviceable"
  | "not-serviceable"
  | "invalid";

type AddressAction =
  | "select"
  | "edit"
  | "delete"
  | "default";

export type AddressCardActionHandler = (
  address: Address,
) => unknown;

// ==========================================
// ADDRESS CARD PROPS
// ==========================================

export interface AddressCardProps {
  address: Address;

  variant?: AddressCardVariant;

  purpose?: AddressCardPurpose;

  selected?: boolean;

  isSelected?: boolean;

  selectable?: boolean;

  showAddressType?: boolean;

  showDefaultBadge?: boolean;

  showPhone?: boolean;

  showAlternatePhone?: boolean;

  showLandmark?: boolean;

  showCountry?: boolean;

  showActions?: boolean;

  showEdit?: boolean;

  showDelete?: boolean;

  showSetDefault?: boolean;

  showDeliveryStatus?: boolean;

  confirmBeforeDelete?: boolean;

  requireServiceablePincode?: boolean;

  deliveryStatus?: AddressDeliveryStatus;

  deliveryMessage?: string;

  loading?: boolean;

  disabled?: boolean;

  animated?: boolean;

  error?: string | null;

  onSelect?: AddressCardActionHandler;

  onEdit?: AddressCardActionHandler;

  onDelete?: AddressCardActionHandler;

  onSetDefault?: AddressCardActionHandler;

  className?: string;
}

// ==========================================
// ADDRESS TYPE CONFIGURATION
// ==========================================

const addressTypeConfig = {
  home: {
    label: "Home",

    icon: Home,
  },

  office: {
    label: "Office",

    icon: BriefcaseBusiness,
  },

  other: {
    label: "Other",

    icon: MapPin,
  },
};

// ==========================================
// ADDRESS TYPE LABEL
// ==========================================

export function getAddressTypeLabel(
  type: AddressType,
): string {
  return (
    addressTypeConfig[type]?.label ??
    "Other"
  );
}

// ==========================================
// FORMAT PHONE NUMBER
// ==========================================

export function formatAddressPhone(
  phone?: string,
): string {
  if (!phone) {
    return "";
  }

  const digits =
    phone.replace(/\D/g, "");

  const normalized =
    digits.length === 12 &&
    digits.startsWith("91")
      ? digits.slice(2)
      : digits;

  if (normalized.length === 10) {
    return `+91 ${normalized.slice(
      0,
      5,
    )} ${normalized.slice(5)}`;
  }

  return phone.trim();
}

// ==========================================
// FORMAT ADDRESS LINES
// ==========================================

export function getAddressLines(
  address: Address,
): string[] {
  return [
    address.addressLine1?.trim(),

    address.addressLine2?.trim(),
  ].filter(
    (value): value is string =>
      Boolean(value),
  );
}

// ==========================================
// FORMAT CITY AND STATE
// ==========================================

export function formatAddressLocation(
  address: Address,
): string {
  const location = [
    address.city?.trim(),

    address.state?.trim(),
  ]
    .filter(Boolean)
    .join(", ");

  const pincode =
    address.pincode?.trim();

  if (pincode) {
    return location
      ? `${location} - ${pincode}`
      : pincode;
  }

  return location;
}

// ==========================================
// COMPLETE ADDRESS FORMAT
// ==========================================

export function formatFullAddress(
  address: Address,
): string {
  return [
    ...getAddressLines(address),

    address.landmark?.trim()
      ? `Near ${address.landmark.trim()}`
      : "",

    formatAddressLocation(address),

    address.country?.trim(),
  ]
    .filter(Boolean)
    .join(", ");
}

// ==========================================
// VERIFY ACTION RESULT
// ==========================================

function getActionResultError(
  result: unknown,
): string | null {
  if (result === false) {
    return "Unable to complete this action.";
  }

  if (
    typeof result === "object" &&
    result !== null &&
    "success" in result &&
    result.success === false
  ) {
    if (
      "message" in result &&
      typeof result.message === "string"
    ) {
      return result.message;
    }

    return "Unable to complete this action.";
  }

  return null;
}

// ==========================================
// ADDRESS TYPE BADGE
// ==========================================

function AddressTypeBadge({
  type,
}: {
  type: AddressType;
}) {
  const config =
    addressTypeConfig[type] ??
    addressTypeConfig.other;

  const Icon =
    config.icon;

  return (
    <span className="inline-flex items-center gap-1.5 rounded-md bg-[#F5F1EC] px-2.5 py-1 text-[11px] font-semibold text-[#800020]">
      <Icon
        size={13}

        aria-hidden="true"
      />

      {config.label}
    </span>
  );
}

// ==========================================
// DEFAULT ADDRESS BADGE
// ==========================================

function DefaultAddressBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-[#D4A64E]/30 bg-[#D4A64E]/10 px-2 py-1 text-[10px] font-semibold text-[#8B650B]">
      <Star
        size={12}

        aria-hidden="true"

        className="fill-current"
      />

      Default
    </span>
  );
}

// ==========================================
// DELIVERY STATUS COMPONENT
// ==========================================

function AddressDeliveryInformation({
  status,

  message,
}: {
  status: AddressDeliveryStatus;

  message?: string;
}) {
  if (status === "not-checked") {
    return (
      <div className="flex items-start gap-2 rounded-lg bg-[#F5F1EC]/70 p-3 text-xs text-gray-600">
        <MapPin
          size={15}

          aria-hidden="true"

          className="mt-0.5 shrink-0 text-[#800020]"
        />

        <span>
          {message ??
            "Delivery availability will be checked after selection."}
        </span>
      </div>
    );
  }

  if (status === "checking") {
    return (
      <div
        role="status"

        className="flex items-center gap-2 rounded-lg bg-[#F5F1EC] p-3 text-xs text-[#800020]"
      >
        <Loader2
          size={15}

          aria-hidden="true"

          className="animate-spin motion-reduce:animate-none"
        />

        {message ??
          "Checking delivery availability..."}
      </div>
    );
  }

  if (status === "serviceable") {
    return (
      <div
        role="status"

        className="flex items-start gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-xs text-green-700"
      >
        <CheckCircle2
          size={16}

          aria-hidden="true"

          className="shrink-0"
        />

        <div className="min-w-0">
          <p className="font-semibold">
            Delivery available
          </p>

          {message && (
            <p className="mt-1 leading-relaxed">
              {message}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      role="status"

      className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800"
    >
      <AlertCircle
        size={16}

        aria-hidden="true"

        className="shrink-0"
      />

      <div className="min-w-0">
        <p className="font-semibold">
          {status === "invalid"
            ? "Invalid pincode"
            : "Delivery unavailable"}
        </p>

        <p className="mt-1 leading-relaxed">
          {message ??
            (
              status === "invalid"
                ? "Please update this address with a valid pincode."
                : "Delivery is not available for this pincode."
            )}
        </p>
      </div>
    </div>
  );
}

// ==========================================
// DELETE CONFIRMATION
// ==========================================

interface DeleteConfirmationProps {
  name: string;

  loading?: boolean;

  onConfirm: () => void;

  onCancel: () => void;
}

function DeleteConfirmation({
  name,

  loading = false,

  onConfirm,

  onCancel,
}: DeleteConfirmationProps) {
  return (
    <div
      role="group"

      aria-label="Confirm address deletion"

      className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-600">
          <Trash2
            size={17}

            aria-hidden="true"
          />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-red-800">
            Remove Address?
          </p>

          <p className="mt-1 text-xs leading-relaxed text-red-700">
            Are you sure you want to remove
            the saved address for{" "}

            <strong>
              {name}
            </strong>
            ?
          </p>
        </div>

        <button
          type="button"

          disabled={loading}

          aria-label="Cancel address deletion"

          onClick={onCancel}

          className="rounded p-1 text-red-600 hover:bg-red-100 disabled:opacity-50"
        >
          <X size={16} />
        </button>
      </div>

      <div className="mt-4 flex flex-wrap justify-end gap-2">
        <button
          type="button"

          disabled={loading}

          onClick={onCancel}

          className="rounded-md border border-red-200 bg-white px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="button"

          disabled={loading}

          onClick={onConfirm}

          className="inline-flex items-center justify-center gap-2 rounded-md bg-red-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <Loader2
              size={14}

              aria-hidden="true"

              className="animate-spin motion-reduce:animate-none"
            />
          ) : (
            <Trash2
              size={14}

              aria-hidden="true"
            />
          )}

          {loading
            ? "Removing..."
            : "Remove Address"}
        </button>
      </div>
    </div>
  );
}

// ==========================================
// ADDRESS CARD SKELETON
// ==========================================

export function AddressCardSkeleton({
  variant = "default",

  className = "",
}: {
  variant?: AddressCardVariant;

  className?: string;
}) {
  const compact =
    variant === "compact";

  return (
    <article
      aria-busy="true"

      aria-label="Loading address"

      className={[
        "animate-pulse rounded-xl",
        "border border-[#DED9D3]",
        "bg-white",
        "motion-reduce:animate-none",

        compact
          ? "p-4"
          : "p-5",

        className,
      ].filter(Boolean).join(" ")}
    >
      <div className="mb-4 flex items-center justify-between">
        <div className="h-6 w-20 rounded-md bg-[#F5F1EC]" />

        <div className="h-5 w-16 rounded-md bg-[#F5F1EC]" />
      </div>

      <div className="mb-3 h-5 w-36 rounded bg-[#F5F1EC]" />

      <div className="space-y-2">
        <div className="h-3 w-full rounded bg-[#F5F1EC]" />

        <div className="h-3 w-4/5 rounded bg-[#F5F1EC]" />

        <div className="h-3 w-2/3 rounded bg-[#F5F1EC]" />
      </div>

      <div className="mt-4 h-4 w-32 rounded bg-[#F5F1EC]" />

      <div className="mt-5 flex justify-end gap-3 border-t border-[#DED9D3] pt-4">
        <div className="h-7 w-16 rounded bg-[#F5F1EC]" />

        <div className="h-7 w-16 rounded bg-[#F5F1EC]" />
      </div>

      <span className="sr-only">
        Loading address details...
      </span>
    </article>
  );
}

// ==========================================
// MAIN ADDRESS CARD
// ==========================================

export function AddressCard({
  address,

  variant = "default",

  purpose = "shipping",

  selected = false,

  isSelected,

  selectable = true,

  showAddressType = true,

  showDefaultBadge = true,

  showPhone = true,

  showAlternatePhone = true,

  showLandmark = true,

  showCountry = true,

  showActions = true,

  showEdit = true,

  showDelete = true,

  showSetDefault = true,

  showDeliveryStatus = true,

  confirmBeforeDelete = true,

  requireServiceablePincode = false,

  deliveryStatus = "not-checked",

  deliveryMessage,

  loading = false,

  disabled = false,

  animated = true,

  error,

  onSelect,

  onEdit,

  onDelete,

  onSetDefault,

  className = "",
}: AddressCardProps) {
  // ========================================
  // UNIQUE IDENTIFIERS
  // ========================================

  const generatedId =
    useId();

  const titleId =
    `${generatedId}-address-title`;

  // ========================================
  // LOCAL STATE
  // ========================================

  const [
    activeAction,

    setActiveAction,
  ] = useState<AddressAction | null>(
    null,
  );

  const [
    showDeleteConfirmation,

    setShowDeleteConfirmation,
  ] = useState(false);

  const [
    actionError,

    setActionError,
  ] = useState("");

  const actionRequestRef =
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
  // COMPONENT CONFIGURATION
  // ========================================

  const compact =
    variant === "compact";

  const cardSelected =
    isSelected ?? selected;

  const isBusy =
    loading ||
    activeAction !== null;

  const isDisabled =
    disabled ||
    isBusy;

  // ========================================
  // ADDRESS CONTENT
  // ========================================

  const addressLines =
    getAddressLines(address);

  const addressLocation =
    formatAddressLocation(address);

  const phone =
    formatAddressPhone(
      address.phone,
    );

  const alternatePhone =
    formatAddressPhone(
      address.alternatePhone,
    );

  // ========================================
  // DELIVERY STATUS
  // ========================================

  const isDeliveryUnavailable =
    deliveryStatus ===
      "not-serviceable" ||

    deliveryStatus ===
      "invalid";

  const deliverySelectionBlocked =
    purpose === "shipping" &&

    requireServiceablePincode &&

    isDeliveryUnavailable;

  // An unverified address can be selected
  // so the parent can request its quote.
  // Checkout progression remains guarded
  // by the final delivery verification.

  const canSelect =
    selectable &&
    Boolean(onSelect) &&
    !isDisabled &&
    !showDeleteConfirmation &&
    !deliverySelectionBlocked;

  // ========================================
  // AVAILABLE ACTIONS
  // ========================================

  const canEdit =
    showActions &&
    showEdit &&
    Boolean(onEdit);

  const canDelete =
    showActions &&
    showDelete &&
    Boolean(onDelete);

  const canSetDefault =
    showActions &&
    showSetDefault &&
    !address.isDefault &&
    Boolean(onSetDefault);

  const hasActions =
    canEdit ||
    canDelete ||
    canSetDefault;

  // ========================================
  // COMMON ACTION HANDLER
  // ========================================

  const executeAction = async (
    action: AddressAction,

    handler?:
      AddressCardActionHandler,
  ): Promise<boolean> => {
    if (
      !handler ||
      isDisabled ||
      actionRequestRef.current
    ) {
      return false;
    }

    actionRequestRef.current = true;

    setActiveAction(
      action,
    );

    setActionError("");

    try {
      const result =
        await handler(address);

      const resultError =
        getActionResultError(
          result,
        );

      if (resultError) {
        setActionError(
          resultError,
        );

        return false;
      }

      return true;
    } catch (requestError) {
      setActionError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to complete this action. Please try again.",
      );

      return false;
    } finally {
      actionRequestRef.current = false;

      setActiveAction(null);
    }
  };

  // ========================================
  // SELECT ADDRESS
  // ========================================

  const handleSelect = async () => {
    if (
      !canSelect ||
      cardSelected
    ) {
      return;
    }

    await executeAction(
      "select",

      onSelect,
    );
  };

  // ========================================
  // EDIT ADDRESS
  // ========================================

  const handleEdit = async () => {
    if (!canEdit) {
      return;
    }

    setShowDeleteConfirmation(false);

    await executeAction(
      "edit",

      onEdit,
    );
  };

  // ========================================
  // SET DEFAULT ADDRESS
  // ========================================

  const handleSetDefault = async () => {
    if (!canSetDefault) {
      return;
    }

    await executeAction(
      "default",

      onSetDefault,
    );
  };

  // ========================================
  // CONFIRM DELETE
  // ========================================

  const handleConfirmDelete =
    async () => {
      if (!canDelete) {
        return;
      }

      const success =
        await executeAction(
          "delete",

          onDelete,
        );

      if (success) {
        setShowDeleteConfirmation(false);
      }
    };

  // ========================================
  // DELETE ADDRESS
  // ========================================

  const handleDelete = () => {
    if (
      !canDelete ||
      isDisabled
    ) {
      return;
    }

    setActionError("");

    if (confirmBeforeDelete) {
      setShowDeleteConfirmation(true);

      return;
    }

    void handleConfirmDelete();
  };

  // ========================================
  // ACTIVE ERROR
  // ========================================

  const activeError =
    actionError ||
    error ||
    "";

  // ========================================
  // CARD STYLES
  // ========================================

  const cardStyles = [
    "relative overflow-hidden",

    "rounded-xl border bg-white",

    "transition-colors duration-200",

    "motion-reduce:transition-none",

    cardSelected
      ? "border-[#800020] ring-1 ring-[#800020]/20"
      : "border-[#DED9D3]",

    selectable &&
    !isDisabled &&
    onSelect
      ? "hover:border-[#800020]/60"
      : "",

    disabled
      ? "opacity-70"
      : "",

    compact
      ? "p-4"
      : "p-5",

    className,
  ]
    .filter(Boolean)
    .join(" ");

  // ========================================
  // ADDRESS SELECT LABEL
  // ========================================

  const selectionLabel =
    purpose === "billing"
      ? "Use Billing Address"
      : purpose === "account"
        ? "Select Address"
        : "Deliver to This Address";

  // ========================================
  // COMPONENT RENDER
  // ========================================

  return (
    <motion.article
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

      transition={{
        duration:
          enableAnimation
            ? 0.25
            : 0,
      }}

      aria-labelledby={titleId}

      aria-busy={isBusy}

      className={cardStyles}
    >
      {/* Selected address indicator */}

      {cardSelected && (
        <div
          aria-hidden="true"

          className="absolute inset-y-0 left-0 w-1 bg-[#800020]"
        />
      )}

      {/* ==================================
          CARD HEADER
      ================================== */}

      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          {showAddressType && (
            <AddressTypeBadge
              type={address.type}
            />
          )}

          {showDefaultBadge &&
            address.isDefault && (
              <DefaultAddressBadge />
            )}
        </div>

        {/* Address selection control */}

        {selectable &&
          onSelect && (
            <button
              type="button"

              disabled={
                !canSelect
              }

              aria-pressed={
                cardSelected
              }

              aria-label={
                `Select address for ${address.fullName}`
              }

              onClick={() => {
                void handleSelect();
              }}

              className={[
                "flex h-6 w-6 shrink-0",

                "items-center justify-center",

                "rounded-full border-2",

                "transition-colors",

                "focus-visible:outline-none",

                "focus-visible:ring-2",

                "focus-visible:ring-[#D4A64E]",

                "focus-visible:ring-offset-2",

                "disabled:cursor-not-allowed",

                cardSelected
                  ? "border-[#800020] bg-[#800020] text-white"
                  : "border-[#B9B1A8] bg-white text-[#800020]",
              ].join(" ")}
            >
              {activeAction === "select" ? (
                <Loader2
                  size={13}

                  aria-hidden="true"

                  className="animate-spin motion-reduce:animate-none"
                />
              ) : cardSelected ? (
                <Check
                  size={14}

                  strokeWidth={2.5}

                  aria-hidden="true"
                />
              ) : null}
            </button>
          )}
      </div>

      {/* ==================================
          CUSTOMER INFORMATION
      ================================== */}

      <div className="mt-4">
        <h3
          id={titleId}

          className={[
            "break-words font-semibold text-[#171717]",

            compact
              ? "text-sm"
              : "text-base",
          ].join(" ")}
        >
          {address.fullName}
        </h3>

        {/* Primary phone */}

        {showPhone && phone && (
          <div className="mt-2 flex items-center gap-2 text-xs text-gray-600">
            <Phone
              size={14}

              aria-hidden="true"

              className="shrink-0 text-[#800020]"
            />

            <span>
              {phone}
            </span>
          </div>
        )}

        {/* Alternate phone */}

        {showAlternatePhone &&
          alternatePhone && (
            <p className="mt-1 pl-[22px] text-[11px] text-gray-500">
              Alternate: {alternatePhone}
            </p>
          )}
      </div>

      {/* ==================================
          ADDRESS DETAILS
      ================================== */}

      <div className="mt-4 flex items-start gap-2.5">
        <MapPin
          size={17}

          strokeWidth={1.8}

          aria-hidden="true"

          className="mt-0.5 shrink-0 text-[#800020]"
        />

        <div className="min-w-0 space-y-1 text-sm leading-relaxed text-gray-600">
          {addressLines.map(
            (line, index) => (
              <p
                key={`${index}-${line}`}

                className="break-words"
              >
                {line}
              </p>
            ),
          )}

          {showLandmark &&
            address.landmark && (
              <p className="break-words text-xs text-gray-500">
                Landmark:{" "}

                {address.landmark}
              </p>
            )}

          <p className="break-words font-medium text-[#171717]">
            {addressLocation}
          </p>

          {showCountry &&
            address.country && (
              <p className="text-xs text-gray-500">
                {address.country}
              </p>
            )}
        </div>
      </div>

      {/* ==================================
          DELIVERY INFORMATION
      ================================== */}

      {showDeliveryStatus &&
        purpose === "shipping" && (
          <div className="mt-4">
            <AddressDeliveryInformation
              status={
                deliveryStatus
              }

              message={
                deliveryMessage
              }
            />
          </div>
        )}

      {/* ==================================
          SELECTED STATUS
      ================================== */}

      {cardSelected &&
        selectable && (
          <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-[#800020]">
            <ShieldCheck
              size={15}

              aria-hidden="true"
            />

            {purpose === "billing"
              ? "Selected Billing Address"
              : purpose === "account"
                ? "Selected Address"
                : "Selected Delivery Address"}
          </div>
        )}

      {/* ==================================
          SELECT ADDRESS BUTTON
      ================================== */}

      {selectable &&
        onSelect &&
        !cardSelected && (
          <button
            type="button"

            disabled={
              !canSelect
            }

            onClick={() => {
              void handleSelect();
            }}

            className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-[#800020] px-4 py-2.5 text-xs font-semibold text-[#800020] transition-colors hover:bg-[#800020] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A64E] disabled:cursor-not-allowed disabled:border-gray-200 disabled:bg-gray-50 disabled:text-gray-400"
          >
            {activeAction === "select" ? (
              <Loader2
                size={15}

                aria-hidden="true"

                className="animate-spin motion-reduce:animate-none"
              />
            ) : (
              <MapPin
                size={15}

                aria-hidden="true"
              />
            )}

            {activeAction === "select"
              ? "Selecting Address..."
              : selectionLabel}
          </button>
        )}

      {/* ==================================
          ACTION ERROR
      ================================== */}

      {activeError && (
        <div
          role="alert"

          className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700"
        >
          <AlertCircle
            size={16}

            aria-hidden="true"

            className="shrink-0"
          />

          <span className="min-w-0 flex-1 break-words">
            {activeError}
          </span>

          {actionError && (
            <button
              type="button"

              aria-label="Dismiss error"

              onClick={() =>
                setActionError("")
              }

              className="shrink-0"
            >
              <X size={14} />
            </button>
          )}
        </div>
      )}

      {/* ==================================
          ADDRESS ACTIONS
      ================================== */}

      {hasActions &&
        !showDeleteConfirmation && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#DED9D3] pt-4">

            {/* Set default */}

            {canSetDefault && (
              <button
                type="button"

                disabled={
                  isDisabled
                }

                onClick={() => {
                  void handleSetDefault();
                }}

                className="inline-flex items-center gap-1.5 rounded-md px-1 py-1 text-[11px] font-semibold text-[#800020] transition-colors hover:text-[#590016] hover:underline disabled:cursor-not-allowed disabled:opacity-50"
              >
                {activeAction === "default" ? (
                  <Loader2
                    size={14}

                    aria-hidden="true"

                    className="animate-spin motion-reduce:animate-none"
                  />
                ) : (
                  <Star
                    size={14}

                    aria-hidden="true"
                  />
                )}

                {activeAction === "default"
                  ? "Updating..."
                  : "Set as Default"}
              </button>
            )}

            {/* Edit and delete actions */}

            <div className="ml-auto flex items-center gap-2">

              {/* Edit */}

              {canEdit && (
                <button
                  type="button"

                  disabled={
                    isDisabled
                  }

                  onClick={() => {
                    void handleEdit();
                  }}

                  className="inline-flex items-center gap-1.5 rounded-md border border-[#DED9D3] px-3 py-2 text-xs font-medium text-[#800020] transition-colors hover:border-[#800020] hover:bg-[#800020]/5 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {activeAction === "edit" ? (
                    <Loader2
                      size={13}

                      aria-hidden="true"

                      className="animate-spin motion-reduce:animate-none"
                    />
                  ) : (
                    <Pencil
                      size={13}

                      aria-hidden="true"
                    />
                  )}

                  Edit
                </button>
              )}

              {/* Delete */}

              {canDelete && (
                <button
                  type="button"

                  disabled={
                    isDisabled
                  }

                  onClick={
                    handleDelete
                  }

                  className="inline-flex items-center gap-1.5 rounded-md border border-red-200 px-3 py-2 text-xs font-medium text-red-600 transition-colors hover:border-red-400 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {activeAction === "delete" ? (
                    <Loader2
                      size={13}

                      aria-hidden="true"

                      className="animate-spin motion-reduce:animate-none"
                    />
                  ) : (
                    <Trash2
                      size={13}

                      aria-hidden="true"
                    />
                  )}

                  Remove
                </button>
              )}
            </div>
          </div>
        )}

      {/* ==================================
          DELETE CONFIRMATION
      ================================== */}

      <AnimatePresence initial={false}>
        {showDeleteConfirmation && (
          <motion.div
            initial={
              enableAnimation
                ? {
                    opacity: 0,

                    y: -5,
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

            transition={{
              duration:
                enableAnimation
                  ? 0.2
                  : 0,
            }}
          >
            <DeleteConfirmation
              name={
                address.fullName
              }

              loading={
                isDisabled
              }

              onConfirm={() => {
                void handleConfirmDelete();
              }}

              onCancel={() =>
                setShowDeleteConfirmation(
                  false,
                )
              }
            />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default AddressCard;