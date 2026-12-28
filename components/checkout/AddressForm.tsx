"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type InputHTMLAttributes,
} from "react";

import {
  Home,
  BriefcaseBusiness,
  MapPin,
  UserRound,
  Phone,
  Building2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  Save,
  X,
} from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

import {
  checkPincode,
} from "@/services/pincode.service";

import type {
  Address,
  AddressType,
  CreateAddressPayload,
} from "@/types/address";

import type {
  PostalOffice,
} from "@/types/delivery";

// ==========================================
// RUBY WATCH — CHECKOUT ADDRESS FORM
// ==========================================

export type AddressFormMode =
  | "create"
  | "edit";

export type AddressPurpose =
  | "shipping"
  | "billing"
  | "account";

// ==========================================
// PINCODE VERIFICATION TYPES
// ==========================================

export interface AddressPincodeVerification {
  status:
    | "serviceable"
    | "not-serviceable"
    | "invalid";

  message?: string;

  city?: string;

  district?: string;

  state?: string;

  country?: string;

  postalVerified?: boolean;

  postOffices?: PostalOffice[];
}

export type AddressPincodeVerifier = (
  pincode: string,
) =>
  | AddressPincodeVerification
  | Promise<AddressPincodeVerification>;

// ==========================================
// FORM VALUES
// ==========================================

export interface AddressFormValues {
  fullName: string;

  phone: string;

  alternatePhone: string;

  addressLine1: string;

  addressLine2: string;

  landmark: string;

  city: string;

  state: string;

  pincode: string;

  country: string;

  type: AddressType;

  isDefault: boolean;
}

// ==========================================
// FORM ERRORS
// ==========================================

export type AddressFormErrors =
  Partial<
    Record<
      keyof AddressFormValues,
      string
    >
  >;

// ==========================================
// FORM PROPS
// ==========================================

export interface AddressFormProps {
  address?: Address | null;

  initialValues?: Partial<AddressFormValues>;

  userId?: string;

  mode?: AddressFormMode;

  purpose?: AddressPurpose;

  title?: string;

  description?: string;

  submitButtonText?: string;

  showHeader?: boolean;

  showCancelButton?: boolean;

  showAlternatePhone?: boolean;

  showLandmark?: boolean;

  showAddressType?: boolean;

  showDefaultOption?: boolean;

  showCountry?: boolean;

  autoVerifyPincode?: boolean;

  autoFillCityState?: boolean;

  requireServiceablePincode?: boolean;

  loading?: boolean;

  disabled?: boolean;

  error?: string | null;

  animated?: boolean;

  onVerifyPincode?: AddressPincodeVerifier;

  onSubmit: (
    payload: CreateAddressPayload,
  ) => unknown;

  onCancel?: () => void;

  className?: string;
}

// ==========================================
// DEFAULT FORM VALUES
// ==========================================

export const defaultAddressFormValues:
  AddressFormValues = {
    fullName: "",

    phone: "",

    alternatePhone: "",

    addressLine1: "",

    addressLine2: "",

    landmark: "",

    city: "",

    state: "",

    pincode: "",

    country: "India",

    type: "home",

    isDefault: false,
  };

// ==========================================
// ADDRESS TYPES
// ==========================================

const addressTypes = [
  {
    id: "home" as const,

    label: "Home",

    icon: Home,
  },

  {
    id: "office" as const,

    label: "Office",

    icon: BriefcaseBusiness,
  },

  {
    id: "other" as const,

    label: "Other",

    icon: MapPin,
  },
];

// ==========================================
// INDIAN STATES AND UNION TERRITORIES
// ==========================================

const indianStates = [
  "Andaman and Nicobar Islands",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
];

// ==========================================
// NORMALIZE PHONE
// ==========================================

export function normalizeAddressPhone(
  value: string,
): string {
  let digits = value.replace(/\D/g, "");

  if (
    digits.length === 12 &&
    digits.startsWith("91")
  ) {
    digits = digits.slice(2);
  }

  return digits.slice(0, 10);
}

// ==========================================
// NORMALIZE PINCODE
// ==========================================

export function normalizeAddressPincode(
  value: string,
): string {
  return value
    .replace(/\D/g, "")
    .slice(0, 6);
}

// ==========================================
// VALIDATE PHONE
// ==========================================

export function isValidAddressPhone(
  value: string,
): boolean {
  return /^[6-9]\d{9}$/.test(
    value.trim(),
  );
}

// ==========================================
// VALIDATE PINCODE
// ==========================================

export function isValidAddressPincode(
  value: string,
): boolean {
  return /^[1-9]\d{5}$/.test(
    value.trim(),
  );
}

// ==========================================
// NORMALIZE TEXT
// ==========================================

function normalizeText(
  value: string,
): string {
  return value
    .trim()
    .replace(/\s+/g, " ");
}

// ==========================================
// NORMALIZE STATE NAME
// ==========================================

function normalizeStateName(
  value: string,
): string {
  const state = normalizeText(value);

  const aliases: Record<string, string> = {
    "orissa": "Odisha",

    "uttaranchal": "Uttarakhand",

    "pondicherry": "Puducherry",

    "nct of delhi": "Delhi",

    "new delhi": "Delhi",

    "andaman & nicobar islands":
      "Andaman and Nicobar Islands",

    "jammu & kashmir":
      "Jammu and Kashmir",

    "dadra and nagar haveli":
      "Dadra and Nagar Haveli and Daman and Diu",

    "daman and diu":
      "Dadra and Nagar Haveli and Daman and Diu",
  };

  return (
    aliases[state.toLowerCase()] ??
    indianStates.find(
      (item) =>
        item.toLowerCase() ===
        state.toLowerCase(),
    ) ??
    state
  );
}

// ==========================================
// DEFAULT PINCODE VERIFICATION
// ==========================================

async function defaultPincodeVerifier(
  pincode: string,
  signal?: AbortSignal,
  forceRefresh = false,
): Promise<AddressPincodeVerification> {
  const result = await checkPincode(
    pincode,
    {
      forceRefresh,

      ...(signal ? { signal } : {}),
    },
  );

  if (result.status === "not-checked") {
    throw new Error(
      result.message ||
        "Unable to verify pincode. Please try again.",
    );
  }

  return {
    status: result.status,

    message: result.message,

    postalVerified:
      result.postalVerified ?? false,

    postOffices:
      result.postOffices ?? [],

    ...(result.location
      ? {
          city: result.location.city,

          district:
            result.location.district ??
            result.location.city,

          state: normalizeStateName(
            result.location.state,
          ),

          country:
            result.location.country || "India",
        }
      : {}),
  };
}

// ==========================================
// INITIAL FORM VALUES
// ==========================================

export function getAddressFormValues(
  address?: Address | null,

  initialValues?: Partial<AddressFormValues>,
): AddressFormValues {
  const values: AddressFormValues = {
    ...defaultAddressFormValues,

    ...(address
      ? {
          fullName: address.fullName,

          phone: normalizeAddressPhone(
            address.phone,
          ),

          alternatePhone:
            normalizeAddressPhone(
              address.alternatePhone ?? "",
            ),

          addressLine1:
            address.addressLine1,

          addressLine2:
            address.addressLine2 ?? "",

          landmark:
            address.landmark ?? "",

          city: address.city,

          state: address.state,

          pincode:
            normalizeAddressPincode(
              address.pincode,
            ),

          country:
            address.country || "India",

          type: address.type,

          isDefault: address.isDefault,
        }
      : {}),

    ...initialValues,
  };

  return {
    ...values,

    phone: normalizeAddressPhone(
      values.phone,
    ),

    alternatePhone:
      normalizeAddressPhone(
        values.alternatePhone,
      ),

    pincode: normalizeAddressPincode(
      values.pincode,
    ),

    state: normalizeStateName(
      values.state,
    ),
  };
}

// ==========================================
// VALIDATE ADDRESS FORM
// ==========================================

export function validateAddressForm(
  values: AddressFormValues,
): AddressFormErrors {
  const errors: AddressFormErrors = {};

  const fullName = normalizeText(
    values.fullName,
  );

  // Full name.

  if (!fullName) {
    errors.fullName =
      "Please enter your full name.";
  } else if (fullName.length < 2) {
    errors.fullName =
      "Name must contain at least 2 characters.";
  } else if (fullName.length > 100) {
    errors.fullName =
      "Name cannot exceed 100 characters.";
  }

  // Primary phone.

  if (!values.phone.trim()) {
    errors.phone =
      "Please enter your mobile number.";
  } else if (
    !isValidAddressPhone(values.phone)
  ) {
    errors.phone =
      "Please enter a valid 10-digit Indian mobile number.";
  }

  // Alternate phone.

  if (
    values.alternatePhone.trim() &&
    !isValidAddressPhone(
      values.alternatePhone,
    )
  ) {
    errors.alternatePhone =
      "Please enter a valid alternate mobile number.";
  }

  // Address line 1.

  const addressLine1 =
    values.addressLine1.trim();

  if (!addressLine1) {
    errors.addressLine1 =
      "Please enter your house number and address.";
  } else if (addressLine1.length < 3) {
    errors.addressLine1 =
      "Please enter a more complete address.";
  } else if (addressLine1.length > 250) {
    errors.addressLine1 =
      "Address cannot exceed 250 characters.";
  }

  // Address line 2.

  if (
    values.addressLine2.trim().length > 250
  ) {
    errors.addressLine2 =
      "Address cannot exceed 250 characters.";
  }

  // Landmark.

  if (
    values.landmark.trim().length > 150
  ) {
    errors.landmark =
      "Landmark cannot exceed 150 characters.";
  }

  // Pincode.

  if (!values.pincode.trim()) {
    errors.pincode =
      "Please enter your delivery pincode.";
  } else if (
    !isValidAddressPincode(values.pincode)
  ) {
    errors.pincode =
      "Please enter a valid 6-digit Indian pincode.";
  }

  // City.

  if (!values.city.trim()) {
    errors.city =
      "Please enter your city.";
  } else if (
    values.city.trim().length > 100
  ) {
    errors.city =
      "City name cannot exceed 100 characters.";
  }

  // State.

  if (!values.state.trim()) {
    errors.state =
      "Please select your state.";
  }

  // Country.

  if (
    values.country.trim().toLowerCase() !==
    "india"
  ) {
    errors.country =
      "This address form currently supports India only.";
  }

  // Address type.

  if (
    !["home", "office", "other"].includes(
      values.type,
    )
  ) {
    errors.type =
      "Please select an address type.";
  }

  return errors;
}

// ==========================================
// CREATE ADDRESS PAYLOAD
// ==========================================

export function createAddressFormPayload(
  values: AddressFormValues,

  userId?: string,
): CreateAddressPayload {
  const alternatePhone =
    normalizeAddressPhone(
      values.alternatePhone,
    );

  const addressLine2 =
    normalizeText(values.addressLine2);

  const landmark =
    normalizeText(values.landmark);

  return {
    ...(userId ? { userId } : {}),

    fullName:
      normalizeText(values.fullName),

    phone:
      normalizeAddressPhone(values.phone),

    ...(alternatePhone
      ? { alternatePhone }
      : {}),

    addressLine1:
      normalizeText(values.addressLine1),

    ...(addressLine2
      ? { addressLine2 }
      : {}),

    ...(landmark
      ? { landmark }
      : {}),

    city:
      normalizeText(values.city),

    state:
      normalizeStateName(values.state),

    pincode:
      normalizeAddressPincode(
        values.pincode,
      ),

    country:
      normalizeText(values.country),

    type: values.type,

    isDefault: values.isDefault,
  };
}

// ==========================================
// ADDRESS INPUT COMPONENT
// ==========================================

interface AddressInputProps
  extends InputHTMLAttributes<HTMLInputElement> {
  label: string;

  error?: string | undefined;
}

function AddressInput({
  id,

  label,

  error,

  required = false,

  className = "",

  ...props
}: AddressInputProps) {
  const generatedId = useId();

  const inputId = id ?? generatedId;

  const errorId = `${inputId}-error`;

  return (
    <div className="min-w-0">
      <label
        htmlFor={inputId}
        className="mb-2 block text-sm font-medium text-[#171717]"
      >
        {label}

        {required && (
          <span
            aria-hidden="true"
            className="ml-1 text-[#800020]"
          >
            *
          </span>
        )}
      </label>

      <input
        {...props}
        id={inputId}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={
          error
            ? errorId
            : props["aria-describedby"]
        }
        className={[
          "w-full rounded-lg border bg-white",
          "px-4 py-3 text-sm text-[#171717]",
          "placeholder:text-gray-400",
          "outline-none transition-colors",
          "focus:ring-1 focus:ring-[#800020]",
          "disabled:cursor-not-allowed",
          "disabled:bg-gray-50",
          error
            ? "border-red-500"
            : "border-[#DED9D3] focus:border-[#800020]",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
      />

      {error && (
        <p
          id={errorId}
          role="alert"
          className="mt-1.5 flex items-start gap-1.5 text-xs text-red-600"
        >
          <AlertCircle
            size={13}
            aria-hidden="true"
            className="mt-0.5 shrink-0"
          />

          {error}
        </p>
      )}
    </div>
  );
}

// ==========================================
// SECTION HEADING
// ==========================================

function SectionHeading({
  title,

  icon: Icon,
}: {
  title: string;

  icon: typeof UserRound;
}) {
  return (
    <div className="mb-4 flex items-center gap-2.5">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#800020]/5 text-[#800020]">
        <Icon
          size={18}
          aria-hidden="true"
        />
      </div>

      <h3 className="text-sm font-semibold text-[#171717]">
        {title}
      </h3>
    </div>
  );
}

// ==========================================
// PINCODE LOOKUP STATE
// ==========================================

interface PincodeLookupState {
  requestKey: string;

  result:
    | AddressPincodeVerification
    | null;

  error: string | null;
}

// ==========================================
// PINCODE STATUS COMPONENT
// ==========================================

function PincodeStatus({
  loading,

  result,

  error,

  onRetry,

  disabled = false,
}: {
  loading: boolean;

  result:
    | AddressPincodeVerification
    | null;

  error: string | null;

  onRetry?: () => void;

  disabled?: boolean;
}) {
  // Loading state.

  if (loading) {
    return (
      <div
        role="status"
        className="mt-2 flex items-center gap-2 rounded-lg bg-[#F5F1EC] p-3 text-xs text-[#800020]"
      >
        <Loader2
          size={16}
          aria-hidden="true"
          className="animate-spin motion-reduce:animate-none"
        />

        Verifying pincode and delivery availability...
      </div>
    );
  }

  // API error state.

  if (error) {
    return (
      <div
        role="alert"
        className="mt-2 rounded-lg border border-amber-200 bg-amber-50 p-3"
      >
        <div className="flex items-start gap-2 text-xs text-amber-800">
          <AlertCircle
            size={17}
            aria-hidden="true"
            className="shrink-0"
          />

          <div>
            <p className="font-semibold">
              Verification unsuccessful
            </p>

            <p className="mt-1 leading-relaxed">
              {error}
            </p>
          </div>
        </div>

        {onRetry && (
          <button
            type="button"
            disabled={disabled}
            onClick={onRetry}
            className="mt-3 inline-flex items-center gap-1.5 rounded-md border border-amber-300 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-50"
          >
            <RefreshCw size={13} />

            Try Again
          </button>
        )}
      </div>
    );
  }

  if (!result) {
    return null;
  }

  const isServiceable =
    result.status === "serviceable";

  const isInvalid =
    result.status === "invalid";

  const postalVerified =
    result.postalVerified === true;

  const title = isInvalid
    ? "Invalid pincode"
    : isServiceable
      ? "Delivery available"
      : postalVerified
        ? "Pincode verified"
        : "Delivery not confirmed";

  return (
    <div
      role="status"
      className={[
        "mt-2 rounded-lg border p-3 text-xs",

        isInvalid
          ? "border-red-200 bg-red-50 text-red-700"
          : isServiceable
            ? "border-green-200 bg-green-50 text-green-700"
            : "border-amber-200 bg-amber-50 text-amber-800",
      ].join(" ")}
    >
      <div className="flex items-start gap-2">
        {!isInvalid &&
        (isServiceable || postalVerified) ? (
          <CheckCircle2
            size={18}
            aria-hidden="true"
            className="shrink-0"
          />
        ) : (
          <AlertCircle
            size={18}
            aria-hidden="true"
            className="shrink-0"
          />
        )}

        <div className="min-w-0 flex-1">
          <p className="font-semibold">
            {title}
          </p>

          {!isInvalid &&
            (result.city || result.state) && (
              <p className="mt-1 font-medium">
                {[
                  result.city,
                  result.state,
                  result.country,
                ]
                  .filter(Boolean)
                  .join(", ")}
              </p>
            )}

          {result.message && (
            <p className="mt-1 leading-relaxed">
              {result.message}
            </p>
          )}

          {postalVerified &&
            result.status ===
              "not-serviceable" && (
              <p className="mt-2 font-medium">
                Delivery is currently unavailable
                for this pincode.
              </p>
            )}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// MAIN ADDRESS FORM
// ==========================================

function AddressFormContent({
  address,

  initialValues,

  userId,

  mode,

  purpose = "shipping",

  title,

  description,

  submitButtonText,

  showHeader = true,

  showCancelButton = true,

  showAlternatePhone = true,

  showLandmark = true,

  showAddressType = true,

  showDefaultOption = true,

  showCountry = true,

  autoVerifyPincode = true,

  autoFillCityState = true,

  requireServiceablePincode = false,

  loading = false,

  disabled = false,

  error,

  animated = true,

  onVerifyPincode,

  onSubmit,

  onCancel,

  className = "",
}: AddressFormProps) {
  // ========================================
  // FORM IDENTIFIERS
  // ========================================

  const formId = useId();

  const stateId =
    `${formId}-state`;

  const stateErrorId =
    `${formId}-state-error`;

  const postOfficeId =
    `${formId}-post-office`;

  const addressTypeName =
    `${formId}-address-type`;

  // ========================================
  // FORM MODE
  // ========================================

  const isEdit =
    mode === "edit" ||
    (
      mode === undefined &&
      Boolean(address)
    );

  const formTitle =
    title ??
    (
      isEdit
        ? "Edit Address"
        : purpose === "billing"
          ? "Add Billing Address"
          : "Add New Address"
    );

  const formDescription =
    description ??
    (
      purpose === "billing"
        ? "Enter your billing address details."
        : "Enter your address details for delivery."
    );

  const buttonText =
    submitButtonText ??
    (
      isEdit
        ? "Update Address"
        : "Save Address"
    );

  // ========================================
  // FORM STATE
  // ========================================

  const [values, setValues] =
    useState<AddressFormValues>(
      () =>
        getAddressFormValues(
          address,
          initialValues,
        ),
    );

  const [errors, setErrors] =
    useState<AddressFormErrors>({});

  const [submitError, setSubmitError] =
    useState("");

  const [submitting, setSubmitting] =
    useState(false);

  const [lookupState, setLookupState] =
    useState<PincodeLookupState | null>(
      null,
    );

  const [lookupVersion, setLookupVersion] =
    useState(0);

  const [manualPincode, setManualPincode] =
    useState("");

  const [
    selectedPostOffice,
    setSelectedPostOffice,
  ] = useState("");

  const submitRequestRef =
    useRef(false);

  const verifierRef =
    useRef(onVerifyPincode);

  // Keep the parent callback current without
  // restarting lookup on every parent render.

  useEffect(() => {
    verifierRef.current =
      onVerifyPincode;
  }, [onVerifyPincode]);

  // ========================================
  // ANIMATION
  // ========================================

  const prefersReducedMotion =
    useReducedMotion();

  const enableAnimation =
    animated &&
    !prefersReducedMotion;

  const isBusy =
    loading || submitting;

  const isDisabled =
    disabled || isBusy;

  // ========================================
  // PINCODE CONFIGURATION
  // ========================================

  const currentPincode =
    values.pincode;

  const validPincode =
    isValidAddressPincode(
      currentPincode,
    );

  const shouldVerifyPincode =
    validPincode &&
    (
      autoVerifyPincode ||
      manualPincode === currentPincode
    );

  const requestKey =
    `${currentPincode}:${lookupVersion}`;

  const currentLookup =
    lookupState?.requestKey === requestKey
      ? lookupState
      : null;

  const pincodeLoading =
    shouldVerifyPincode &&
    currentLookup === null;

  const pincodeResult =
    currentLookup?.result ?? null;

  const pincodeError =
    currentLookup?.error ?? null;

  const postalVerified =
    pincodeResult?.postalVerified === true;

  const postOffices =
    pincodeResult?.postOffices ?? [];

  // ========================================
  // UPDATE FORM FIELD
  // ========================================

  const setField = <
    K extends keyof AddressFormValues,
  >(
    key: K,

    value: AddressFormValues[K],
  ) => {
    setValues((previous) => ({
      ...previous,

      [key]: value,
    }));

    setErrors((previous) => {
      const next = { ...previous };

      delete next[key];

      return next;
    });

    setSubmitError("");
  };

  // ========================================
  // PINCODE CHANGE
  // ========================================

  const handlePincodeChange = (
    value: string,
  ) => {
    const normalized =
      normalizeAddressPincode(value);

    if (normalized === values.pincode) {
      return;
    }

    setValues((previous) => ({
      ...previous,

      pincode: normalized,

      city: autoFillCityState
        ? ""
        : previous.city,

      state: autoFillCityState
        ? ""
        : previous.state,

      country: "India",
    }));

    setManualPincode("");

    setSelectedPostOffice("");

    setLookupState(null);

    setLookupVersion(
      (previous) => previous + 1,
    );

    setSubmitError("");

    setErrors((previous) => {
      const next = { ...previous };

      delete next.pincode;

      delete next.city;

      delete next.state;

      delete next.country;

      return next;
    });
  };

  // ========================================
  // AUTO PINCODE VERIFICATION
  // ========================================

  useEffect(() => {
    if (!shouldVerifyPincode) {
      return;
    }

    let active = true;

    const controller =
      new AbortController();

    const timeoutId =
      window.setTimeout(() => {
        const verify = async () => {
          try {
            // Postal verification is always
            // performed independently.

            const postalResult =
              await defaultPincodeVerifier(
                currentPincode,

                controller.signal,
              );

            if (
              !active ||
              controller.signal.aborted
            ) {
              return;
            }

            let result = postalResult;

            // Apply existing parent delivery
            // rules without losing postal data.

            const parentVerifier =
              verifierRef.current;

            if (
              parentVerifier &&
              postalResult.status !== "invalid"
            ) {
              const deliveryResult =
                await parentVerifier(
                  currentPincode,
                );

              if (
                !active ||
                controller.signal.aborted
              ) {
                return;
              }

              result = {
                ...postalResult,

                status:
                  deliveryResult.status,

                message:
                  deliveryResult.message ??
                  postalResult.message ??
                  "",
              };
            }

            // Save lookup result.

            setLookupState({
              requestKey,

              result,

              error: null,
            });

            // Auto-fill location even when
            // delivery is not serviceable.

            if (
              autoFillCityState &&
              result.postalVerified &&
              result.status !== "invalid"
            ) {
              setValues((previous) => {
                if (
                  previous.pincode !==
                  currentPincode
                ) {
                  return previous;
                }

                return {
                  ...previous,

                  city:
                    result.city ||
                    result.district ||
                    previous.city,

                  state: normalizeStateName(
                    result.state ||
                      previous.state,
                  ),

                  country:
                    result.country || "India",
                };
              });

              setErrors((previous) => {
                const next = {
                  ...previous,
                };

                delete next.pincode;

                delete next.city;

                delete next.state;

                delete next.country;

                return next;
              });
            }

            // Invalid postal pincode.

            if (result.status === "invalid") {
              setErrors((previous) => ({
                ...previous,

                pincode:
                  result.message ??
                  "Please enter a valid pincode.",
              }));
            }
          } catch (verificationError) {
            if (
              !active ||
              controller.signal.aborted
            ) {
              return;
            }

            setLookupState({
              requestKey,

              result: null,

              error:
                verificationError instanceof Error
                  ? verificationError.message
                  : "Unable to verify pincode. Please try again.",
            });
          }
        };

        void verify();
      }, autoVerifyPincode ? 350 : 0);

    // Cancel previous lookup when pincode
    // changes or component unmounts.

    return () => {
      active = false;

      controller.abort();

      window.clearTimeout(timeoutId);
    };
  }, [
    shouldVerifyPincode,

    currentPincode,

    requestKey,

    autoVerifyPincode,

    autoFillCityState,
  ]);

  // ========================================
  // MANUAL PINCODE VERIFICATION
  // ========================================

  const handleVerifyPincode = () => {
    if (!validPincode) {
      setErrors((previous) => ({
        ...previous,

        pincode:
          "Please enter a valid 6-digit pincode.",
      }));

      return;
    }

    setSubmitError("");

    setLookupState(null);

    setManualPincode(currentPincode);

    setLookupVersion(
      (previous) => previous + 1,
    );
  };

  // ========================================
  // POST OFFICE SELECTION
  // ========================================

  const handlePostOfficeChange = (
    value: string,
  ) => {
    setSelectedPostOffice(value);

    if (!value) {
      return;
    }

    const office =
      postOffices[Number(value)];

    if (!office) {
      return;
    }

    setValues((previous) => {
      // Preserve existing manually entered
      // area or colony details.

      const existingLocality =
        previous.addressLine2.trim();

      const previousOffice =
        selectedPostOffice
          ? postOffices[
              Number(selectedPostOffice)
            ]
          : undefined;

      let locality = existingLocality;

      if (
        !existingLocality ||
        existingLocality ===
          previousOffice?.name
      ) {
        locality = office.name;
      }

      return {
        ...previous,

        addressLine2: locality,

        city: office.district,

        state: normalizeStateName(
          office.state,
        ),

        country:
          office.country || "India",
      };
    });

    setErrors((previous) => {
      const next = { ...previous };

      delete next.addressLine2;

      delete next.city;

      delete next.state;

      delete next.country;

      return next;
    });

    setSubmitError("");
  };

  // ========================================
  // FORM SUBMISSION
  // ========================================

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (
      isDisabled ||
      submitRequestRef.current
    ) {
      return;
    }

    setSubmitError("");

    // ======================================
    // WAIT FOR PINCODE VERIFICATION
    // ======================================

    if (pincodeLoading) {
      setSubmitError(
        "Please wait for pincode verification.",
      );

      return;
    }

    // ======================================
    // VALIDATE FORM FIELDS
    // ======================================

    const validationErrors =
      validateAddressForm(values);

    if (
      Object.keys(validationErrors).length > 0
    ) {
      setErrors(validationErrors);

      setSubmitError(
        "Please correct the highlighted fields.",
      );

      return;
    }

    // ======================================
    // INVALID POSTAL PINCODE
    // ======================================

    if (
      pincodeResult?.status === "invalid"
    ) {
      setErrors((previous) => ({
        ...previous,

        pincode:
          pincodeResult.message ??
          "Please enter a valid pincode.",
      }));

      return;
    }

    // ======================================
    // VERIFY STATE MATCH
    // ======================================

    const selectedOffice =
      selectedPostOffice
        ? postOffices[
            Number(selectedPostOffice)
          ]
        : undefined;

    const verifiedState =
      selectedOffice?.state ??
      pincodeResult?.state;

    if (
      postalVerified &&
      verifiedState &&
      normalizeStateName(values.state)
        .toLowerCase() !==
        normalizeStateName(verifiedState)
          .toLowerCase()
    ) {
      setErrors((previous) => ({
        ...previous,

        state:
          "Selected state does not match your pincode.",
      }));

      setSubmitError(
        "Please select the correct state for your pincode.",
      );

      return;
    }

    // ======================================
    // REQUIRED DELIVERY VERIFICATION
    // ======================================

    if (requireServiceablePincode) {
      if (pincodeError) {
        setSubmitError(
          "Pincode verification failed. Please retry before continuing.",
        );

        return;
      }

      if (
        !pincodeResult ||
        !postalVerified
      ) {
        setSubmitError(
          "Please verify your delivery pincode.",
        );

        handleVerifyPincode();

        return;
      }

      if (
        pincodeResult.status !== "serviceable"
      ) {
        setErrors((previous) => ({
          ...previous,

          pincode:
            pincodeResult.message ??
            "Delivery is unavailable for this pincode.",
        }));

        setSubmitError(
          "Please enter a serviceable delivery pincode.",
        );

        return;
      }
    }

    // ======================================
    // PREPARE ADDRESS PAYLOAD
    // ======================================

    const payload =
      createAddressFormPayload(
        values,

        userId ?? address?.userId,
      );

    submitRequestRef.current = true;

    setSubmitting(true);

    setErrors({});

    try {
      const result =
        await onSubmit(payload);

      if (result === false) {
        setSubmitError(
          "Unable to save this address. Please try again.",
        );
      } else if (
        typeof result === "object" &&
        result !== null &&
        "success" in result &&
        result.success === false
      ) {
        setSubmitError(
          "message" in result &&
          typeof result.message === "string"
            ? result.message
            : "Unable to save this address.",
        );
      }
    } catch (submissionError) {
      setSubmitError(
        submissionError instanceof Error
          ? submissionError.message
          : "Unable to save address. Please try again.",
      );
    } finally {
      submitRequestRef.current = false;

      setSubmitting(false);
    }
  };

  // ========================================
  // ACTIVE FORM ERROR
  // ========================================

  const activeError =
    submitError ||
    error ||
    "";

  // ========================================
  // STATE OPTIONS
  // ========================================

  const stateOptions =
    values.state &&
    !indianStates.includes(values.state)
      ? [
          ...indianStates,
          values.state,
        ]
      : indianStates;

  // ========================================
  // FORM RENDER
  // ========================================

  return (
    <motion.section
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
      transition={{
        duration:
          enableAnimation ? 0.3 : 0,
      }}
      aria-busy={isBusy}
      className={[
        "overflow-hidden rounded-xl",
        "border border-[#DED9D3]",
        "bg-white shadow-sm",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* ==================================
          FORM HEADER
      ================================== */}

      {showHeader && (
        <div className="flex items-start justify-between gap-4 bg-gradient-to-br from-[#800020] via-[#68001A] to-[#35000D] px-5 py-5 sm:px-6">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-[#D4A64E]">
              <MapPin
                size={23}
                aria-hidden="true"
              />
            </div>

            <div>
              <h2 className="font-serif text-xl font-semibold text-white sm:text-2xl">
                {formTitle}
              </h2>

              <p className="mt-1 text-xs leading-relaxed text-white/70">
                {formDescription}
              </p>
            </div>
          </div>

          {onCancel && (
            <button
              type="button"
              disabled={isBusy}
              aria-label="Close address form"
              onClick={onCancel}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 disabled:opacity-50"
            >
              <X size={18} />
            </button>
          )}
        </div>
      )}

      {/* ==================================
          ADDRESS FORM
      ================================== */}

      <form
        id={formId}
        noValidate
        onSubmit={handleSubmit}
        className="space-y-6 p-4 sm:p-6"
      >
        {/* Form level error */}

        {activeError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            <AlertCircle
              size={18}
              aria-hidden="true"
              className="mt-0.5 shrink-0"
            />

            <p className="min-w-0 flex-1">
              {activeError}
            </p>
          </div>
        )}

        {/* =================================
            CONTACT INFORMATION
        ================================= */}

        <div>
          <SectionHeading
            title="Contact Information"
            icon={UserRound}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Full name */}

            <div className="sm:col-span-2">
              <AddressInput
                label="Full Name"
                name="fullName"
                autoComplete="name"
                placeholder="Enter full name"
                value={values.fullName}
                onChange={(event) =>
                  setField(
                    "fullName",

                    event.target.value,
                  )
                }
                maxLength={100}
                required
                disabled={isDisabled}
                error={errors.fullName}
              />
            </div>

            {/* Mobile number */}

            <AddressInput
              label="Mobile Number"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              placeholder="10-digit mobile number"
              value={values.phone}
              onChange={(event) =>
                setField(
                  "phone",

                  normalizeAddressPhone(
                    event.target.value,
                  ),
                )
              }
              required
              disabled={isDisabled}
              error={errors.phone}
            />

            {/* Alternate phone */}

            {showAlternatePhone && (
              <AddressInput
                label="Alternate Mobile Number"
                name="alternatePhone"
                type="tel"
                inputMode="tel"
                placeholder="Optional mobile number"
                value={values.alternatePhone}
                onChange={(event) =>
                  setField(
                    "alternatePhone",

                    normalizeAddressPhone(
                      event.target.value,
                    ),
                  )
                }
                disabled={isDisabled}
                error={errors.alternatePhone}
              />
            )}
          </div>

          <div className="mt-3 flex items-start gap-1.5 text-[11px] text-gray-500">
            <Phone
              size={13}
              aria-hidden="true"
              className="shrink-0"
            />

            <span>
              Your phone number may be used
              for delivery coordination.
            </span>
          </div>
        </div>

        {/* =================================
            DELIVERY ADDRESS
        ================================= */}

        <div className="border-t border-[#DED9D3] pt-6">
          <SectionHeading
            title={
              purpose === "billing"
                ? "Billing Address"
                : "Delivery Address"
            }
            icon={MapPin}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* =============================
                PINCODE VERIFICATION
            ============================= */}

            <div className="sm:col-span-2">
              <div className="rounded-xl border border-[#DED9D3] bg-[#F5F1EC]/40 p-4">
                <div className="mb-3 flex items-center gap-2">
                  <MapPin
                    size={17}
                    className="text-[#800020]"
                  />

                  <h4 className="text-sm font-semibold text-[#171717]">
                    Check Your Pincode
                  </h4>
                </div>

                <AddressInput
                  label="Pincode"
                  name="pincode"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  placeholder="Enter 6-digit pincode"
                  maxLength={6}
                  value={values.pincode}
                  onChange={(event) =>
                    handlePincodeChange(
                      event.target.value,
                    )
                  }
                  required
                  disabled={isDisabled}
                  error={errors.pincode}
                />

                {!pincodeLoading &&
                  !pincodeResult &&
                  !pincodeError && (
                    <button
                      type="button"
                      disabled={
                        isDisabled ||
                        !validPincode
                      }
                      onClick={
                        handleVerifyPincode
                      }
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#800020] hover:underline disabled:cursor-not-allowed disabled:text-gray-400"
                    >
                      <MapPin size={14} />

                      Check Delivery Availability
                    </button>
                  )}

                {!currentPincode && (
                  <p className="mt-2 text-xs leading-relaxed text-gray-500">
                    Enter your pincode to automatically
                    find your city and state.
                  </p>
                )}

                <PincodeStatus
                  loading={pincodeLoading}
                  result={pincodeResult}
                  error={pincodeError}
                  disabled={isDisabled}
                  onRetry={handleVerifyPincode}
                />
              </div>
            </div>

            {/* =============================
                CITY / DISTRICT
            ============================= */}

            <AddressInput
              label="City / District"
              name="city"
              autoComplete="address-level2"
              placeholder="Enter city or district"
              value={values.city}
              onChange={(event) =>
                setField(
                  "city",

                  event.target.value,
                )
              }
              maxLength={100}
              required
              disabled={
                isDisabled ||
                (
                  pincodeLoading &&
                  autoFillCityState
                )
              }
              error={errors.city}
            />

            {/* =============================
                STATE
            ============================= */}

            <div className="min-w-0">
              <label
                htmlFor={stateId}
                className="mb-2 block text-sm font-medium text-[#171717]"
              >
                State

                <span
                  aria-hidden="true"
                  className="ml-1 text-[#800020]"
                >
                  *
                </span>
              </label>

              <select
                id={stateId}
                name="state"
                autoComplete="address-level1"
                value={values.state}
                onChange={(event) =>
                  setField(
                    "state",

                    event.target.value,
                  )
                }
                required
                disabled={
                  isDisabled ||
                  (
                    pincodeLoading &&
                    autoFillCityState
                  )
                }
                aria-invalid={
                  Boolean(errors.state)
                }
                aria-describedby={
                  errors.state
                    ? stateErrorId
                    : undefined
                }
                className={[
                  "w-full rounded-lg border bg-white",
                  "px-4 py-3 text-sm text-[#171717]",
                  "outline-none transition-colors",
                  "focus:border-[#800020]",
                  "focus:ring-1 focus:ring-[#800020]",
                  "disabled:cursor-not-allowed",
                  "disabled:bg-gray-50",

                  errors.state
                    ? "border-red-500"
                    : "border-[#DED9D3]",
                ].join(" ")}
              >
                <option value="">
                  Select state
                </option>

                {stateOptions.map(
                  (state) => (
                    <option
                      key={state}
                      value={state}
                    >
                      {state}
                    </option>
                  ),
                )}
              </select>

              {errors.state && (
                <p
                  id={stateErrorId}
                  role="alert"
                  className="mt-1.5 text-xs text-red-600"
                >
                  {errors.state}
                </p>
              )}
            </div>

            {/* =============================
                POST OFFICE / LOCALITY
            ============================= */}

            {postalVerified &&
              postOffices.length > 0 && (
                <div className="sm:col-span-2">
                  <label
                    htmlFor={postOfficeId}
                    className="mb-2 block text-sm font-medium text-[#171717]"
                  >
                    Post Office / Locality

                    <span className="ml-1 text-xs font-normal text-gray-400">
                      (Optional)
                    </span>
                  </label>

                  <select
                    id={postOfficeId}
                    value={selectedPostOffice}
                    disabled={isDisabled}
                    onChange={(event) =>
                      handlePostOfficeChange(
                        event.target.value,
                      )
                    }
                    className="w-full rounded-lg border border-[#DED9D3] bg-white px-4 py-3 text-sm text-[#171717] outline-none transition-colors focus:border-[#800020] focus:ring-1 focus:ring-[#800020] disabled:cursor-not-allowed disabled:bg-gray-50"
                  >
                    <option value="">
                      Select your post office
                    </option>

                    {postOffices.map(
                      (office, index) => (
                        <option
                          key={`${office.name}-${index}`}
                          value={String(index)}
                        >
                          {office.name}
                          {office.branchType
                            ? ` (${office.branchType})`
                            : ""}
                        </option>
                      ),
                    )}
                  </select>

                  <p className="mt-1.5 text-xs leading-relaxed text-gray-500">
                    {postOffices.length} postal{" "}
                    {postOffices.length === 1
                      ? "office"
                      : "offices"}{" "}
                    found for this pincode.
                    You can also enter your
                    locality manually.
                  </p>
                </div>
              )}

            {/* =============================
                HOUSE / FLAT / BUILDING
            ============================= */}

            <div className="sm:col-span-2">
              <AddressInput
                label="House / Flat / Building"
                name="addressLine1"
                autoComplete="address-line1"
                placeholder="House number, building or street"
                value={values.addressLine1}
                onChange={(event) =>
                  setField(
                    "addressLine1",

                    event.target.value,
                  )
                }
                maxLength={250}
                required
                disabled={isDisabled}
                error={errors.addressLine1}
              />
            </div>

            {/* =============================
                AREA / COLONY / LOCALITY
            ============================= */}

            <div className="sm:col-span-2">
              <AddressInput
                label="Area / Colony / Locality"
                name="addressLine2"
                autoComplete="address-line2"
                placeholder="Area, village, colony or locality"
                value={values.addressLine2}
                onChange={(event) =>
                  setField(
                    "addressLine2",

                    event.target.value,
                  )
                }
                maxLength={250}
                disabled={isDisabled}
                error={errors.addressLine2}
              />
            </div>

            {/* =============================
                LANDMARK
            ============================= */}

            {showLandmark && (
              <div className="sm:col-span-2">
                <AddressInput
                  label="Landmark"
                  name="landmark"
                  placeholder="Nearby landmark (optional)"
                  value={values.landmark}
                  onChange={(event) =>
                    setField(
                      "landmark",

                      event.target.value,
                    )
                  }
                  maxLength={150}
                  disabled={isDisabled}
                  error={errors.landmark}
                />
              </div>
            )}

            {/* =============================
                COUNTRY
            ============================= */}

            {showCountry && (
              <div className="sm:col-span-2">
                <AddressInput
                  label="Country"
                  name="country"
                  autoComplete="country-name"
                  value={values.country}
                  readOnly
                  required
                  disabled={isDisabled}
                  error={errors.country}
                  className="bg-gray-50"
                />
              </div>
            )}
          </div>
        </div>

        {/* =================================
            ADDRESS TYPE
        ================================= */}

        {showAddressType && (
          <div className="border-t border-[#DED9D3] pt-6">
            <SectionHeading
              title="Address Type"
              icon={Building2}
            />

            <fieldset
              disabled={isDisabled}
              className="grid grid-cols-3 gap-2 sm:gap-3"
            >
              <legend className="sr-only">
                Select address type
              </legend>

              {addressTypes.map((item) => {
                const Icon = item.icon;

                const checked =
                  values.type === item.id;

                return (
                  <label
                    key={item.id}
                    className={[
                      "relative flex cursor-pointer",
                      "flex-col items-center",
                      "justify-center gap-2",
                      "rounded-xl border px-2 py-4",
                      "transition-colors",
                      "focus-within:ring-2",
                      "focus-within:ring-[#D4A64E]",

                      checked
                        ? "border-[#800020] bg-[#800020]/5 text-[#800020]"
                        : "border-[#DED9D3] bg-white text-gray-600",

                      isDisabled
                        ? "cursor-not-allowed opacity-60"
                        : "hover:border-[#800020]",
                    ].join(" ")}
                  >
                    <input
                      type="radio"
                      name={addressTypeName}
                      value={item.id}
                      checked={checked}
                      disabled={isDisabled}
                      onChange={() =>
                        setField(
                          "type",

                          item.id,
                        )
                      }
                      className="sr-only"
                    />

                    <Icon
                      size={22}
                      aria-hidden="true"
                    />

                    <span className="text-xs font-semibold">
                      {item.label}
                    </span>

                    {checked && (
                      <CheckCircle2
                        size={14}
                        aria-hidden="true"
                        className="absolute right-2 top-2"
                      />
                    )}
                  </label>
                );
              })}
            </fieldset>

            {errors.type && (
              <p
                role="alert"
                className="mt-2 text-xs text-red-600"
              >
                {errors.type}
              </p>
            )}
          </div>
        )}

        {/* =================================
            DEFAULT ADDRESS
        ================================= */}

        {showDefaultOption && (
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#DED9D3] bg-[#F5F1EC]/60 p-4">
            <input
              type="checkbox"
              name="isDefault"
              checked={values.isDefault}
              disabled={isDisabled}
              onChange={(event) =>
                setField(
                  "isDefault",

                  event.target.checked,
                )
              }
              className="mt-0.5 h-4 w-4 shrink-0 accent-[#800020]"
            />

            <div>
              <p className="text-sm font-semibold text-[#171717]">
                Make this my default address
              </p>

              <p className="mt-1 text-xs leading-relaxed text-gray-500">
                Use this address automatically
                for future orders.
              </p>
            </div>
          </label>
        )}

        {/* =================================
            FORM ACTIONS
        ================================= */}

        <div className="flex flex-col-reverse gap-3 border-t border-[#DED9D3] pt-5 sm:flex-row sm:justify-end">
          {/* Cancel button */}

          {showCancelButton &&
            onCancel && (
              <button
                type="button"
                disabled={isBusy}
                onClick={onCancel}
                className="flex items-center justify-center gap-2 rounded-lg border border-[#DED9D3] bg-white px-6 py-3 text-sm font-semibold text-gray-600 transition-colors hover:border-[#800020] hover:text-[#800020] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>
            )}

          {/* Submit button */}

          <button
            type="submit"
            disabled={
              isDisabled ||
              pincodeLoading
            }
            aria-busy={isBusy}
            className="flex items-center justify-center gap-2 rounded-lg bg-[#800020] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#590016] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A64E] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400"
          >
            {isBusy ||
            pincodeLoading ? (
              <Loader2
                size={17}
                aria-hidden="true"
                className="animate-spin motion-reduce:animate-none"
              />
            ) : (
              <Save
                size={17}
                aria-hidden="true"
              />
            )}

            {isBusy
              ? "Saving Address..."
              : pincodeLoading
                ? "Verifying Pincode..."
                : buttonText}
          </button>
        </div>
      </form>
    </motion.section>
  );
}

// ==========================================
// ADDRESS FORM WRAPPER
// ==========================================

export function AddressForm(
  props: AddressFormProps,
) {
  const formKey = [
    props.mode ??
      (
        props.address
          ? "edit"
          : "create"
      ),

    props.address?.id ??
      "new-address",

    props.purpose ??
      "shipping",
  ].join(":");

  return (
    <AddressFormContent
      key={formKey}
      {...props}
    />
  );
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default AddressForm;