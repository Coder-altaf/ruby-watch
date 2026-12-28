"use client";

import {
  useEffect,
  useId,
  useState,
  type FormEvent,
} from "react";

import {
  Save,
  X,
  MapPin,
  Loader2,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Home,
  BriefcaseBusiness,
} from "lucide-react";

import {
  validateAddress,
  normalizeAddressPayload,
  type AddressValidationErrors,
} from "@/services/address.service";

import {
  lookupPincode,
  isValidPincode,
} from "@/services/pincode.service";

import type {
  Address,
  AddressType,
  CreateAddressPayload,
} from "@/types/address";

import type { PostalLookupResult } from "@/types/delivery";

// ==========================================
// TYPES
// ==========================================

export interface AddressFormProps {
  address?: Address;
  fullName?: string;
  phone?: string;

  onSave: (data: CreateAddressPayload) => void;
  onCancel: () => void;
}

interface PostalRequestState {
  requestKey: string;
  result: PostalLookupResult | null;
  error: string | null;
}

// ==========================================
// FORM FIELDS
// ==========================================

const fields = [
  {
    name: "fullName",
    label: "Full Name",
    required: true,
    max: 100,
    autoComplete: "name",
  },
  {
    name: "phone",
    label: "Mobile Number",
    required: true,
    max: 10,
    autoComplete: "tel-national",
  },
  {
    name: "alternatePhone",
    label: "Alternate Mobile Number",
    required: false,
    max: 10,
    autoComplete: "off",
  },
  {
    name: "pincode",
    label: "Pincode",
    required: true,
    max: 6,
    autoComplete: "postal-code",
  },
  {
    name: "city",
    label: "City / District",
    required: true,
    max: 100,
    autoComplete: "address-level2",
  },
  {
    name: "state",
    label: "State",
    required: true,
    max: 100,
    autoComplete: "address-level1",
  },
  {
    name: "addressLine1",
    label: "House No. / Street Address",
    required: true,
    max: 250,
    autoComplete: "address-line1",
  },
  {
    name: "addressLine2",
    label: "Area / Locality",
    required: false,
    max: 250,
    autoComplete: "address-line2",
  },
  {
    name: "landmark",
    label: "Landmark",
    required: false,
    max: 150,
    autoComplete: "off",
  },
] as const;

// ==========================================
// ADDRESS TYPES
// ==========================================

const addressTypes = [
  {
    value: "home" as AddressType,
    label: "Home",
    icon: Home,
  },
  {
    value: "office" as AddressType,
    label: "Office",
    icon: BriefcaseBusiness,
  },
  {
    value: "other" as AddressType,
    label: "Other",
    icon: MapPin,
  },
];

// ==========================================
// INDIAN STATES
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
// COMPACT INPUT STYLE
// ==========================================

const inputStyle = [
  "min-h-10 w-full min-w-0 rounded-lg",
  "border border-[#DED9D3]",
  "bg-white px-3 py-2",
  "text-base text-gray-900 sm:text-sm",
  "outline-none transition",
  "placeholder:text-gray-400",
  "focus:border-[#800020]",
  "focus:ring-2 focus:ring-[#800020]/10",
  "disabled:cursor-not-allowed",
  "disabled:bg-gray-50",
].join(" ");

// ==========================================
// NORMALIZE STATE
// ==========================================

function normalizeState(value: string): string {
  const state = value.trim();

  const aliases: Record<string, string> = {
    orissa: "Odisha",
    uttaranchal: "Uttarakhand",
    pondicherry: "Puducherry",

    "new delhi": "Delhi",
    "nct of delhi": "Delhi",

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
        item.toLowerCase() === state.toLowerCase(),
    ) ??
    state
  );
}

// ==========================================
// ADDRESS FORM CONTENT
// ==========================================

function AddressFormContent({
  address,
  fullName = "",
  phone = "",
  onSave,
  onCancel,
}: AddressFormProps) {
  const formId = useId();

  const [form, setForm] =
    useState<CreateAddressPayload>({
      fullName: address?.fullName ?? fullName,
      phone: address?.phone ?? phone,
      alternatePhone: address?.alternatePhone ?? "",

      addressLine1: address?.addressLine1 ?? "",
      addressLine2: address?.addressLine2 ?? "",
      landmark: address?.landmark ?? "",

      city: address?.city ?? "",
      state: normalizeState(address?.state ?? ""),
      pincode: address?.pincode ?? "",

      country: "India",
      type: address?.type ?? "home",
      isDefault: address?.isDefault ?? false,
    });

  const [errors, setErrors] =
    useState<AddressValidationErrors>({});

  const [submitError, setSubmitError] = useState("");

  const [postalRequest, setPostalRequest] =
    useState<PostalRequestState | null>(null);

  const [retryVersion, setRetryVersion] = useState(0);

  const [selectedPostOffice, setSelectedPostOffice] =
    useState("");

  // ========================================
  // PINCODE STATE
  // ========================================

  const pincode = form.pincode.trim();

  const validPincode = isValidPincode(pincode);

  const requestKey = `${pincode}:${retryVersion}`;

  const activeRequest =
    postalRequest?.requestKey === requestKey
      ? postalRequest
      : null;

  const postalResult = activeRequest?.result ?? null;

  const postalError = activeRequest?.error ?? null;

  const pincodeLoading =
    validPincode && activeRequest === null;

  const postalVerified =
    postalResult?.status === "valid" &&
    postalResult.isValid;

  const postOffices = postalResult?.postOffices ?? [];

  // ========================================
  // CHANGE FIELD
  // ========================================

  function handleChange<
    K extends keyof CreateAddressPayload,
  >(
    name: K,
    value: CreateAddressPayload[K],
  ) {
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => {
      const next = { ...previous };

      delete next[name as keyof AddressValidationErrors];

      return next;
    });

    setSubmitError("");
  }

  // ========================================
  // CHANGE PINCODE
  // ========================================

  function handlePincodeChange(value: string) {
    const normalized = value
      .replace(/\D/g, "")
      .slice(0, 6);

    if (normalized === form.pincode) return;

    setForm((previous) => ({
      ...previous,
      pincode: normalized,
      city: "",
      state: "",
      country: "India",
    }));

    setPostalRequest(null);
    setSelectedPostOffice("");
    setRetryVersion(0);
    setSubmitError("");

    setErrors((previous) => {
      const next = { ...previous };

      delete next.pincode;
      delete next.city;
      delete next.state;

      return next;
    });
  }

  // ========================================
  // AUTOMATIC PINCODE VERIFICATION
  // ========================================

  useEffect(() => {
    if (!validPincode) return;

    let active = true;

    const controller = new AbortController();

    const timeoutId = window.setTimeout(() => {
      async function verifyPostalCode() {
        try {
          const result = await lookupPincode(
            pincode,
            {
              signal: controller.signal,
              forceRefresh: retryVersion > 0,
            },
          );

          if (
            !active ||
            controller.signal.aborted
          ) {
            return;
          }

          if (
            result.status === "error" ||
            result.status === "not-checked"
          ) {
            setPostalRequest({
              requestKey,
              result: null,
              error:
                result.message ||
                "Unable to verify pincode. Please try again.",
            });

            return;
          }

          setPostalRequest({
            requestKey,
            result,
            error: null,
          });

          if (
            result.status === "invalid" ||
            !result.isValid
          ) {
            setErrors((previous) => ({
              ...previous,
              pincode:
                result.message ||
                "Please enter a valid pincode.",
            }));

            return;
          }

          if (result.location) {
            const location = result.location;

            setForm((previous) => {
              if (previous.pincode.trim() !== pincode) {
                return previous;
              }

              return {
                ...previous,

                city:
                  location.city ||
                  location.district ||
                  previous.city,

                state: normalizeState(location.state),

                country: "India",
              };
            });

            setErrors((previous) => {
              const next = { ...previous };

              delete next.pincode;
              delete next.city;
              delete next.state;

              return next;
            });
          }
        } catch (error) {
          if (
            !active ||
            controller.signal.aborted
          ) {
            return;
          }

          setPostalRequest({
            requestKey,
            result: null,

            error:
              error instanceof Error
                ? error.message
                : "Unable to verify pincode. Please try again.",
          });
        }
      }

      void verifyPostalCode();
    }, 350);

    return () => {
      active = false;
      controller.abort();
      window.clearTimeout(timeoutId);
    };
  }, [
    pincode,
    validPincode,
    requestKey,
    retryVersion,
  ]);

  // ========================================
  // RETRY PINCODE
  // ========================================

  function handleRetry() {
    if (!validPincode) {
      setErrors((previous) => ({
        ...previous,
        pincode: "Please enter a valid 6-digit pincode.",
      }));

      return;
    }

    setPostalRequest(null);
    setSelectedPostOffice("");
    setSubmitError("");

    setRetryVersion((previous) => previous + 1);
  }

  // ========================================
  // POST OFFICE
  // ========================================

  function handlePostOfficeChange(value: string) {
    const previousOffice =
      selectedPostOffice !== ""
        ? postOffices[Number(selectedPostOffice)]
        : undefined;

    setSelectedPostOffice(value);

    if (value === "") return;

    const office = postOffices[Number(value)];

    if (!office) return;

    setForm((previous) => {
      const currentLocality =
        previous.addressLine2?.trim() ?? "";

      const locality =
        !currentLocality ||
        currentLocality === previousOffice?.name
          ? office.name
          : currentLocality;

      return {
        ...previous,
        addressLine2: locality,
        city: office.district,
        state: normalizeState(office.state),
        country: "India",
      };
    });

    setErrors((previous) => {
      const next = { ...previous };

      delete next.city;
      delete next.state;
      delete next.addressLine2;

      return next;
    });

    setSubmitError("");
  }

  // ========================================
  // SAVE ADDRESS
  // ========================================

  function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setSubmitError("");

    if (pincodeLoading) {
      setSubmitError(
        "Please wait for pincode verification.",
      );

      return;
    }

    const validationErrors = validateAddress(form);

    if (!validPincode) {
      validationErrors.pincode =
        "Please enter a valid 6-digit Indian pincode.";
    }

    if (postalResult?.status === "invalid") {
      validationErrors.pincode =
        postalResult.message ||
        "This pincode could not be found.";
    }

    if (
      validPincode &&
      !postalVerified &&
      postalResult?.status !== "invalid"
    ) {
      validationErrors.pincode =
        "Please verify your pincode before saving.";
    }

    const selectedOffice =
      selectedPostOffice !== ""
        ? postOffices[Number(selectedPostOffice)]
        : undefined;

    const verifiedState =
      selectedOffice?.state ??
      postalResult?.location?.state;

    if (
      postalVerified &&
      verifiedState &&
      normalizeState(form.state).toLowerCase() !==
        normalizeState(verifiedState).toLowerCase()
    ) {
      validationErrors.state =
        "Selected state does not match your pincode.";
    }

    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      setSubmitError(
        "Please correct the highlighted fields.",
      );

      return;
    }

    const normalized = normalizeAddressPayload(form);

    onSave({
      ...normalized,
      alternatePhone: normalized.alternatePhone ?? "",
      addressLine2: normalized.addressLine2 ?? "",
      landmark: normalized.landmark ?? "",
    });
  }

  const stateOptions =
    form.state &&
    !indianStates.includes(form.state)
      ? [...indianStates, form.state]
      : indianStates;

  // ========================================
  // RENDER
  // ========================================

  return (
    <section className="w-full min-w-0 rounded-xl border border-[#DED9D3] bg-white shadow-sm">

      {/* FORM HEADER */}

      <div className="flex items-center justify-between gap-2 rounded-t-xl border-b border-[#DED9D3] bg-[#F5F1EC] p-3 sm:p-4">

        <div className="flex min-w-0 items-center gap-2.5">

          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#800020]">
            <MapPin size={19} />
          </div>

          <div className="min-w-0">

            <h2 className="text-sm font-semibold sm:text-base">
              {address
                ? "Edit Address"
                : "Add New Address"}
            </h2>

            <p className="mt-0.5 text-xs leading-relaxed text-gray-500">
              {address
                ? "Update your delivery details."
                : "Enter your delivery details."}
            </p>

          </div>

        </div>

        <button
          type="button"
          onClick={onCancel}
          aria-label="Close address form"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-gray-500 hover:bg-white hover:text-[#800020]"
        >
          <X size={18} />
        </button>

      </div>

      {/* FORM */}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="min-w-0 space-y-4 p-3 sm:p-4"
      >

        {submitError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-700"
          >
            <AlertCircle
              size={16}
              className="shrink-0"
            />

            <p className="min-w-0 break-words">
              {submitError}
            </p>
          </div>
        )}

        {/* FORM FIELDS */}

        <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">

          {fields.map((field) => {
            const fieldId = `${formId}-${field.name}`;

            const fieldError = errors[field.name];

            const numeric = [
              "phone",
              "alternatePhone",
              "pincode",
            ].includes(field.name);

            const fullWidth = [
              "pincode",
              "addressLine1",
            ].includes(field.name);

            const locationField =
              field.name === "city" ||
              field.name === "state";

            return (
              <div
                key={field.name}
                className={
                  fullWidth
                    ? "min-w-0 sm:col-span-2"
                    : "min-w-0"
                }
              >

                <label
                  htmlFor={fieldId}
                  className="mb-1.5 block text-xs font-medium text-gray-700 sm:text-sm"
                >
                  {field.label}

                  {field.required && (
                    <span className="ml-1 text-[#800020]">
                      *
                    </span>
                  )}
                </label>

                {/* STATE SELECT */}

                {field.name === "state" ? (
                  <select
                    id={fieldId}
                    name={field.name}
                    autoComplete="address-level1"
                    value={form.state}
                    required={field.required}
                    disabled={pincodeLoading}
                    aria-invalid={Boolean(fieldError)}
                    aria-describedby={
                      fieldError
                        ? `${fieldId}-error`
                        : undefined
                    }
                    onChange={(event) =>
                      handleChange(
                        "state",
                        event.target.value,
                      )
                    }
                    className={`${inputStyle} ${
                      fieldError ? "border-red-500" : ""
                    }`}
                  >

                    <option value="">
                      Select state
                    </option>

                    {stateOptions.map((state) => (
                      <option
                        key={state}
                        value={state}
                      >
                        {state}
                      </option>
                    ))}

                  </select>

                ) : field.name === "pincode" ? (

                  /* PINCODE INPUT */

                  <div className="relative">

                    <MapPin
                      size={17}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#800020]"
                    />

                    <input
                      id={fieldId}
                      name={field.name}
                      type="text"
                      inputMode="numeric"
                      autoComplete="postal-code"
                      value={form.pincode}
                      maxLength={6}
                      required
                      placeholder="Enter 6-digit pincode"
                      aria-invalid={Boolean(fieldError)}
                      aria-describedby={
                        fieldError
                          ? `${fieldId}-error`
                          : undefined
                      }
                      onChange={(event) =>
                        handlePincodeChange(
                          event.target.value,
                        )
                      }
                      className={`${inputStyle} pl-9 pr-10 ${
                        fieldError
                          ? "border-red-500"
                          : postalVerified
                            ? "border-green-500"
                            : ""
                      }`}
                    />

                    {pincodeLoading && (
                      <Loader2
                        size={17}
                        className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-[#800020]"
                      />
                    )}

                    {postalVerified && (
                      <CheckCircle2
                        size={17}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-green-600"
                      />
                    )}

                  </div>

                ) : (

                  /* NORMAL INPUT */

                  <input
                    id={fieldId}
                    name={field.name}
                    type={
                      field.name === "phone" ||
                      field.name === "alternatePhone"
                        ? "tel"
                        : "text"
                    }
                    inputMode={
                      numeric ? "numeric" : "text"
                    }
                    autoComplete={field.autoComplete}
                    value={form[field.name] ?? ""}
                    maxLength={field.max}
                    required={field.required}
                    disabled={
                      locationField && pincodeLoading
                    }
                    placeholder={`Enter ${field.label.toLowerCase()}`}
                    aria-invalid={Boolean(fieldError)}
                    aria-describedby={
                      fieldError
                        ? `${fieldId}-error`
                        : undefined
                    }
                    onChange={(event) => {
                      const value = numeric
                        ? event.target.value.replace(
                            /\D/g,
                            "",
                          )
                        : event.target.value;

                      handleChange(field.name, value);
                    }}
                    className={`${inputStyle} ${
                      fieldError ? "border-red-500" : ""
                    }`}
                  />

                )}

                {/* FIELD ERROR */}

                {fieldError && (
                  <p
                    id={`${fieldId}-error`}
                    role="alert"
                    className="mt-1 flex items-start gap-1 break-words text-xs text-red-600"
                  >
                    <AlertCircle
                      size={12}
                      className="mt-0.5 shrink-0"
                    />

                    {fieldError}
                  </p>
                )}

                {/* PINCODE LOOKUP STATUS */}

                {field.name === "pincode" && (
                  <div className="mt-1.5 space-y-2">

                    {!pincodeLoading &&
                      !postalResult &&
                      !postalError && (
                        <p className="text-xs text-gray-500">
                          City and state will be detected automatically.
                        </p>
                      )}

                    {pincodeLoading && (
                      <div
                        role="status"
                        className="flex items-center gap-2 rounded-md bg-[#F5F1EC] p-2 text-xs text-[#800020]"
                      >
                        <Loader2
                          size={14}
                          className="animate-spin"
                        />
                        Verifying pincode...
                      </div>
                    )}

                    {postalVerified && (
                      <div
                        role="status"
                        className="flex items-start gap-2 rounded-lg border border-green-200 bg-green-50 p-2.5 text-green-700"
                      >
                        <CheckCircle2
                          size={16}
                          className="shrink-0"
                        />

                        <div className="min-w-0">

                          <p className="text-xs font-semibold">
                            Pincode Verified
                          </p>

                          <p className="mt-0.5 break-words text-xs">
                            {[
                              postalResult?.location?.city,
                              postalResult?.location?.state,
                              "India",
                            ]
                              .filter(Boolean)
                              .join(", ")}
                          </p>

                          <p className="mt-1 text-xs">
                            Delivery availability will be checked at checkout.
                          </p>

                        </div>
                      </div>
                    )}

                    {postalResult?.status === "invalid" && (
                      <div
                        role="alert"
                        className="flex items-start gap-2 rounded-lg bg-red-50 p-2.5 text-xs text-red-700"
                      >
                        <AlertCircle
                          size={15}
                          className="shrink-0"
                        />

                        <div className="min-w-0 break-words">

                          <p className="font-semibold">
                            Invalid Pincode
                          </p>

                          <p className="mt-1">
                            {postalResult.message}
                          </p>

                        </div>
                      </div>
                    )}

                    {postalError && (
                      <div
                        role="alert"
                        className="rounded-lg border border-amber-200 bg-amber-50 p-2.5"
                      >

                        <div className="flex items-start gap-2 text-xs text-amber-800">

                          <AlertCircle
                            size={15}
                            className="shrink-0"
                          />

                          <div className="min-w-0 break-words">

                            <p className="font-semibold">
                              Verification Failed
                            </p>

                            <p className="mt-1">
                              {postalError}
                            </p>

                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={handleRetry}
                          disabled={pincodeLoading}
                          className="mt-2 inline-flex min-h-9 items-center gap-1.5 rounded-md border border-amber-300 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-50"
                        >
                          <RefreshCw size={12} />
                          Try Again
                        </button>

                      </div>
                    )}

                    {/* POST OFFICE */}

                    {postalVerified &&
                      postOffices.length > 0 && (
                        <div className="min-w-0 pt-1">

                          <label
                            htmlFor={`${formId}-post-office`}
                            className="mb-1.5 block text-xs font-medium text-gray-700 sm:text-sm"
                          >
                            Post Office / Locality

                            <span className="ml-1 text-xs font-normal text-gray-400">
                              (Optional)
                            </span>
                          </label>

                          <select
                            id={`${formId}-post-office`}
                            value={selectedPostOffice}
                            onChange={(event) =>
                              handlePostOfficeChange(
                                event.target.value,
                              )
                            }
                            className={inputStyle}
                          >

                            <option value="">
                              Select post office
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

                          <p className="mt-1 text-xs text-gray-500">
                            {postOffices.length} postal{" "}
                            {postOffices.length === 1
                              ? "office"
                              : "offices"}{" "}
                            found. You can also enter your locality manually.
                          </p>

                        </div>
                      )}

                  </div>
                )}

              </div>
            );
          })}

          {/* COUNTRY */}

          <div className="min-w-0 sm:col-span-2">

            <label
              htmlFor={`${formId}-country`}
              className="mb-1.5 block text-xs font-medium text-gray-700 sm:text-sm"
            >
              Country

              <span className="ml-1 text-[#800020]">
                *
              </span>
            </label>

            <input
              id={`${formId}-country`}
              name="country"
              value="India"
              autoComplete="country-name"
              readOnly
              className={`${inputStyle} cursor-default bg-gray-50 text-gray-500`}
            />

          </div>

        </div>

        {/* ADDRESS TYPE */}

        <div className="border-t border-[#DED9D3] pt-3">

          <p className="mb-2 text-xs font-semibold sm:text-sm">
            Address Type
          </p>

          <div className="grid grid-cols-3 gap-2">

            {addressTypes.map((item) => {
              const Icon = item.icon;

              const selected =
                form.type === item.value;

              return (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() =>
                    handleChange("type", item.value)
                  }
                  className={`flex min-h-12 min-w-0 flex-col items-center justify-center gap-1 rounded-lg border px-1 py-2 text-xs font-medium transition sm:flex-row sm:gap-2 ${
                    selected
                      ? "border-[#800020] bg-[#800020]/5 text-[#800020]"
                      : "border-[#DED9D3] bg-white text-gray-600 hover:border-[#800020]"
                  }`}
                >

                  <Icon size={17} />

                  {item.label}

                </button>
              );
            })}

          </div>

          {errors.type && (
            <p className="mt-1 text-xs text-red-600">
              {errors.type}
            </p>
          )}

        </div>

        {/* DEFAULT ADDRESS */}

        <label className="flex min-w-0 cursor-pointer items-start gap-2 rounded-lg border border-[#DED9D3] bg-[#FAF8F5] p-3">

          <input
            type="checkbox"
            checked={Boolean(form.isDefault)}
            onChange={(event) =>
              handleChange(
                "isDefault",
                event.target.checked,
              )
            }
            className="mt-0.5 h-4 w-4 shrink-0 accent-[#800020]"
          />

          <span className="min-w-0">

            <span className="block text-xs font-semibold sm:text-sm">
              Make this my default address
            </span>

            <span className="mt-1 block text-xs leading-relaxed text-gray-500">
              Use this address for your future orders.
            </span>

          </span>

        </label>

        {/* FORM ACTIONS */}

        <div className="grid grid-cols-1 gap-2 border-t border-[#DED9D3] pt-3 sm:flex sm:justify-end">

          <button
            type="button"
            onClick={onCancel}
            className="min-h-10 rounded-lg border border-[#DED9D3] px-4 py-2 text-xs font-medium text-gray-700 hover:border-[#800020] hover:text-[#800020] sm:text-sm"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={pincodeLoading}
            aria-busy={pincodeLoading}
            className="flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[#800020] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#590016] disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
          >

            {pincodeLoading ? (
              <Loader2
                size={16}
                className="animate-spin"
              />
            ) : (
              <Save size={16} />
            )}

            {pincodeLoading
              ? "Verifying Pincode..."
              : address
                ? "Update Address"
                : "Save Address"}

          </button>

        </div>

      </form>

    </section>
  );
}

// ==========================================
// ADDRESS FORM WRAPPER
// ==========================================

export default function AddressForm(
  props: AddressFormProps,
) {
  return (
    <AddressFormContent
      key={props.address?.id ?? "new-address"}
      {...props}
    />
  );
}