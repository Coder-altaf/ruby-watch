import type {
  Address,
  AddressType,
  CreateAddressPayload,
  UpdateAddressPayload,
} from "@/types/address";

// ==========================================
// RUBY WATCH — ADDRESS SERVICE
// ==========================================

// ==========================================
// TYPES
// ==========================================

export type AddressServiceErrorCode =
  | "INVALID_ADDRESS"
  | "ADDRESS_NOT_FOUND"
  | "DUPLICATE_ADDRESS_ID"
  | "INVALID_ADDRESS_OWNER";

export type AddressValidationErrors =
  Partial<
    Record<
      keyof CreateAddressPayload,
      string
    >
  >;

export interface AddressMutationOptions {
  userId?: string;

  id?: string;

  now?: string;
}

export interface AddressMutationResult {
  addresses: Address[];

  address: Address;
}

export interface AddressDeleteResult {
  addresses: Address[];

  removedAddress: Address;
}

// ==========================================
// SERVICE ERROR
// ==========================================

export class AddressServiceError extends Error {
  readonly code: AddressServiceErrorCode;

  readonly errors?: AddressValidationErrors;

  constructor(
    code: AddressServiceErrorCode,

    message: string,

    errors?: AddressValidationErrors,
  ) {
    super(message);

    this.name =
      "AddressServiceError";

    this.code =
      code;

    this.errors =
      errors;
  }
}

// ==========================================
// DEFAULT CONFIGURATION
// ==========================================

export const DEFAULT_ADDRESS_COUNTRY =
  "India";

export const ADDRESS_TYPES:
  readonly AddressType[] = [
    "home",
    "office",
    "other",
  ];

// ==========================================
// NORMALIZE TEXT
// ==========================================

function normalizeText(
  value?: string,
): string {
  return (
    value ?? ""
  )
    .trim()
    .replace(/\s+/g, " ");
}

// ==========================================
// NORMALIZE USER ID
// ==========================================

function normalizeUserId(
  userId?: string,
): string | undefined {
  return userId?.trim() ||
    undefined;
}

// ==========================================
// NORMALIZE PHONE
// ==========================================

export function normalizePhoneNumber(
  phone?: string,
): string {
  const digits =
    (phone ?? "")
      .replace(/\D/g, "");

  if (
    digits.length === 12 &&
    digits.startsWith("91")
  ) {
    return digits.slice(2);
  }

  return digits;
}

// ==========================================
// NORMALIZE PINCODE
// ==========================================

export function normalizePincode(
  pincode?: string,
): string {
  return (
    pincode ?? ""
  ).trim();
}

// ==========================================
// VALIDATE PHONE NUMBER
// ==========================================

export function isValidPhoneNumber(
  phone?: string,
): boolean {
  return /^[6-9]\d{9}$/.test(
    normalizePhoneNumber(phone),
  );
}

// ==========================================
// VALIDATE PINCODE
// ==========================================

export function isValidPincode(
  pincode?: string,
): boolean {
  return /^[1-9]\d{5}$/.test(
    normalizePincode(pincode),
  );
}

// ==========================================
// VALIDATE ADDRESS TYPE
// ==========================================

export function isValidAddressType(
  type: unknown,
): type is AddressType {
  return (
    type === "home" ||
    type === "office" ||
    type === "other"
  );
}

// ==========================================
// GENERATE ADDRESS ID
// ==========================================

export function generateAddressId(): string {
  if (
    typeof globalThis.crypto !==
      "undefined" &&

    typeof globalThis.crypto.randomUUID ===
      "function"
  ) {
    return `address-${globalThis.crypto.randomUUID()}`;
  }

  return [
    "address",

    Date.now().toString(36),

    Math.random()
      .toString(36)
      .slice(2, 12),
  ].join("-");
}

// ==========================================
// CURRENT TIMESTAMP
// ==========================================

function getCurrentTimestamp(
  now?: string,
): string {
  if (now) {
    const parsed =
      new Date(now);

    if (
      Number.isFinite(
        parsed.getTime(),
      )
    ) {
      return parsed.toISOString();
    }
  }

  return new Date()
    .toISOString();
}

// ==========================================
// NORMALIZE ADDRESS PAYLOAD
// ==========================================

export function normalizeAddressPayload(
  payload: CreateAddressPayload,
): CreateAddressPayload {
  const userId =
    normalizeUserId(
      payload.userId,
    );

  const alternatePhone =
    normalizePhoneNumber(
      payload.alternatePhone,
    );

  const addressLine2 =
    normalizeText(
      payload.addressLine2,
    );

  const landmark =
    normalizeText(
      payload.landmark,
    );

  return {
    ...(userId
      ? { userId }
      : {}),

    fullName:
      normalizeText(
        payload.fullName,
      ),

    phone:
      normalizePhoneNumber(
        payload.phone,
      ),

    ...(alternatePhone
      ? { alternatePhone }
      : {}),

    addressLine1:
      normalizeText(
        payload.addressLine1,
      ),

    ...(addressLine2
      ? { addressLine2 }
      : {}),

    ...(landmark
      ? { landmark }
      : {}),

    city:
      normalizeText(
        payload.city,
      ),

    state:
      normalizeText(
        payload.state,
      ),

    pincode:
      normalizePincode(
        payload.pincode,
      ),

    country:
      normalizeText(
        payload.country,
      ) ||
      DEFAULT_ADDRESS_COUNTRY,

    type:
      payload.type,

    isDefault:
      Boolean(
        payload.isDefault,
      ),
  };
}

// ==========================================
// ADDRESS VALIDATION
// ==========================================

export function validateAddress(
  payload: CreateAddressPayload,
): AddressValidationErrors {
  const values =
    normalizeAddressPayload(
      payload,
    );

  const errors:
    AddressValidationErrors = {};

  // Full name.

  if (
    !values.fullName ||
    values.fullName.length < 2
  ) {
    errors.fullName =
      "Please enter a valid full name.";
  } else if (
    values.fullName.length > 100
  ) {
    errors.fullName =
      "Full name cannot exceed 100 characters.";
  }

  // Primary phone.

  if (
    !isValidPhoneNumber(
      values.phone,
    )
  ) {
    errors.phone =
      "Please enter a valid 10-digit Indian mobile number.";
  }

  // Alternate phone.

  if (
    values.alternatePhone &&
    !isValidPhoneNumber(
      values.alternatePhone,
    )
  ) {
    errors.alternatePhone =
      "Please enter a valid alternate mobile number.";
  }

  // Address line 1.

  if (
    !values.addressLine1 ||
    values.addressLine1.length < 3
  ) {
    errors.addressLine1 =
      "Please enter your complete house or street address.";
  } else if (
    values.addressLine1.length > 250
  ) {
    errors.addressLine1 =
      "Address cannot exceed 250 characters.";
  }

  // Address line 2.

  if (
    (values.addressLine2?.length ?? 0) >
      250
  ) {
    errors.addressLine2 =
      "Address cannot exceed 250 characters.";
  }

  // Landmark.

  if (
    (values.landmark?.length ?? 0) >
      150
  ) {
    errors.landmark =
      "Landmark cannot exceed 150 characters.";
  }

  // City.

  if (!values.city) {
    errors.city =
      "Please enter your city.";
  } else if (
    values.city.length > 100
  ) {
    errors.city =
      "City cannot exceed 100 characters.";
  }

  // State.

  if (!values.state) {
    errors.state =
      "Please enter your state.";
  } else if (
    values.state.length > 100
  ) {
    errors.state =
      "State cannot exceed 100 characters.";
  }

  // Pincode.

  if (
    !isValidPincode(
      values.pincode,
    )
  ) {
    errors.pincode =
      "Please enter a valid 6-digit Indian pincode.";
  }

  // Country.

  if (
    values.country?.toLowerCase() !==
      "india"
  ) {
    errors.country =
      "Only Indian addresses are currently supported.";
  }

  // Address type.

  if (
    !isValidAddressType(
      values.type,
    )
  ) {
    errors.type =
      "Please select a valid address type.";
  }

  return errors;
}

// ==========================================
// ASSERT VALID ADDRESS
// ==========================================

export function assertValidAddress(
  payload: CreateAddressPayload,
): void {
  const errors =
    validateAddress(payload);

  if (
    Object.keys(errors).length > 0
  ) {
    const firstError =
      Object.values(errors)[0];

    throw new AddressServiceError(
      "INVALID_ADDRESS",

      firstError ??
        "Please enter valid address details.",

      errors,
    );
  }
}

// ==========================================
// ADDRESS OWNERSHIP
// ==========================================

export function belongsToUser(
  address: Address,

  userId?: string,
): boolean {
  return (
    normalizeUserId(
      address.userId,
    ) ===
    normalizeUserId(userId)
  );
}

// ==========================================
// SORT ADDRESSES
// ==========================================

export function sortAddresses(
  addresses: readonly Address[],
): Address[] {
  return [...addresses].sort(
    (first, second) => {
      // Default address always appears first.

      if (
        first.isDefault !==
        second.isDefault
      ) {
        return first.isDefault
          ? -1
          : 1;
      }

      const firstDate =
        Date.parse(
          first.updatedAt ??
          first.createdAt,
        );

      const secondDate =
        Date.parse(
          second.updatedAt ??
          second.createdAt,
        );

      return (
        (
          Number.isFinite(secondDate)
            ? secondDate
            : 0
        ) -
        (
          Number.isFinite(firstDate)
            ? firstDate
            : 0
        )
      );
    },
  );
}

// ==========================================
// GET USER ADDRESSES
// ==========================================

export function getAddresses(
  addresses: readonly Address[],

  userId?: string,
): Address[] {
  return sortAddresses(
    addresses.filter(
      (address) =>
        belongsToUser(
          address,
          userId,
        ),
    ),
  );
}

// ==========================================
// GET ADDRESS BY ID
// ==========================================

export function getAddressById(
  addresses: readonly Address[],

  id: string,

  userId?: string,
): Address | null {
  return (
    addresses.find(
      (address) =>
        address.id === id &&

        belongsToUser(
          address,
          userId,
        ),
    ) ?? null
  );
}

// ==========================================
// GET DEFAULT ADDRESS
// ==========================================

export function getDefaultAddress(
  addresses: readonly Address[],

  userId?: string,
): Address | null {
  const userAddresses =
    getAddresses(
      addresses,
      userId,
    );

  return (
    userAddresses.find(
      (address) =>
        address.isDefault,
    ) ??
    userAddresses[0] ??
    null
  );
}

// ==========================================
// ASSERT ADDRESS EXISTS
// ==========================================

function requireAddress(
  addresses: readonly Address[],

  id: string,

  userId?: string,
): Address {
  const address =
    getAddressById(
      addresses,
      id,
      userId,
    );

  if (!address) {
    throw new AddressServiceError(
      "ADDRESS_NOT_FOUND",

      "Address not found.",
    );
  }

  return address;
}

// ==========================================
// NORMALIZE DEFAULT ADDRESS
// ==========================================

// Every user or guest address collection
// can have only one default address.

function normalizeDefaultAddresses(
  addresses: readonly Address[],

  userId?: string,

  preferredAddressId?: string,

  now?: string,
): Address[] {
  const userAddresses =
    getAddresses(
      addresses,
      userId,
    );

  if (!userAddresses.length) {
    return [...addresses];
  }

  const preferredAddress =
    preferredAddressId
      ? userAddresses.find(
          (address) =>
            address.id === preferredAddressId,
        )
      : undefined;

  const defaultAddress =
    preferredAddress ??
    userAddresses.find(
      (address) =>
        address.isDefault,
    ) ??
    userAddresses[0];

  const updatedAt =
    getCurrentTimestamp(now);

  return addresses.map(
    (address) => {
      // Preserve other users' addresses.

      if (
        !belongsToUser(
          address,
          userId,
        )
      ) {
        return address;
      }

      const isDefault =
        address.id ===
        defaultAddress.id;

      if (
        address.isDefault ===
        isDefault
      ) {
        return address;
      }

      return {
        ...address,

        isDefault,

        updatedAt,
      };
    },
  );
}

// ==========================================
// CREATE ADDRESS
// ==========================================

export function createAddress(
  addresses: readonly Address[],

  payload: CreateAddressPayload,

  options: AddressMutationOptions = {},
): AddressMutationResult {
  const userId =
    normalizeUserId(
      options.userId ??
      payload.userId,
    );

  const payloadUserId =
    normalizeUserId(
      payload.userId,
    );

  if (
    options.userId !== undefined &&
    payloadUserId !== undefined &&
    payloadUserId !== userId
  ) {
    throw new AddressServiceError(
      "INVALID_ADDRESS_OWNER",

      "Invalid address owner.",
    );
  }

  const normalized =
    normalizeAddressPayload({
      ...payload,

      userId,
    });

  assertValidAddress(
    normalized,
  );

  const id =
    options.id?.trim() ||
    generateAddressId();

  if (
    addresses.some(
      (address) =>
        address.id === id,
    )
  ) {
    throw new AddressServiceError(
      "DUPLICATE_ADDRESS_ID",

      "An address with this ID already exists.",
    );
  }

  const timestamp =
    getCurrentTimestamp(
      options.now,
    );

  const userAddresses =
    getAddresses(
      addresses,
      userId,
    );

  // Make the first address default.

  const isDefault =
    userAddresses.length === 0 ||
    Boolean(
      normalized.isDefault,
    );

  const address: Address = {
    id,

    ...normalized,

    country:
      normalized.country ??
      DEFAULT_ADDRESS_COUNTRY,

    isDefault,

    createdAt:
      timestamp,

    updatedAt:
      timestamp,
  };

  const nextAddresses =
    normalizeDefaultAddresses(
      [
        ...addresses,

        address,
      ],

      userId,

      isDefault
        ? address.id
        : undefined,

      timestamp,
    );

  const savedAddress =
    requireAddress(
      nextAddresses,

      id,

      userId,
    );

  return {
    addresses:
      nextAddresses,

    address:
      savedAddress,
  };
}

// ==========================================
// UPDATE ADDRESS
// ==========================================

export function updateAddress(
  addresses: readonly Address[],

  payload: UpdateAddressPayload,

  options: AddressMutationOptions = {},
): AddressMutationResult {
  const userId =
    normalizeUserId(
      options.userId,
    );

  const existingAddress =
    requireAddress(
      addresses,

      payload.id,

      userId,
    );

  // Build a complete validated payload
  // while preserving the address owner.

  const mergedPayload:
    CreateAddressPayload = {
      userId,

      fullName:
        existingAddress.fullName,

      phone:
        existingAddress.phone,

      alternatePhone:
        existingAddress.alternatePhone,

      addressLine1:
        existingAddress.addressLine1,

      addressLine2:
        existingAddress.addressLine2,

      landmark:
        existingAddress.landmark,

      city:
        existingAddress.city,

      state:
        existingAddress.state,

      pincode:
        existingAddress.pincode,

      country:
        existingAddress.country,

      type:
        existingAddress.type,

      isDefault:
        existingAddress.isDefault,

      ...payload.data,
    };

  const normalized =
    normalizeAddressPayload(
      mergedPayload,
    );

  assertValidAddress(
    normalized,
  );

  const timestamp =
    getCurrentTimestamp(
      options.now,
    );

  // Rebuild optional fields from normalized
  // data so cleared fields are removed.

  const updatedAddress: Address = {
    id:
      existingAddress.id,

    ...normalized,

    country:
      normalized.country ??
      DEFAULT_ADDRESS_COUNTRY,

    isDefault:
      Boolean(
        normalized.isDefault,
      ),

    createdAt:
      existingAddress.createdAt,

    updatedAt:
      timestamp,
  };

  let nextAddresses =
    addresses.map(
      (address) =>
        address.id === payload.id
          ? updatedAddress
          : address,
    );

  let preferredAddressId:
    string | undefined;

  if (
    updatedAddress.isDefault
  ) {
    preferredAddressId =
      updatedAddress.id;
  } else if (
    existingAddress.isDefault &&
    payload.data.isDefault === false
  ) {
    preferredAddressId =
      getAddresses(
        nextAddresses,

        userId,
      ).find(
        (address) =>
          address.id !==
          updatedAddress.id,
      )?.id;
  }

  nextAddresses =
    normalizeDefaultAddresses(
      nextAddresses,

      userId,

      preferredAddressId,

      timestamp,
    );

  return {
    addresses:
      nextAddresses,

    address:
      requireAddress(
        nextAddresses,

        updatedAddress.id,

        userId,
      ),
  };
}

// ==========================================
// DELETE ADDRESS
// ==========================================

export function deleteAddress(
  addresses: readonly Address[],

  id: string,

  options: AddressMutationOptions = {},
): AddressDeleteResult {
  const userId =
    normalizeUserId(
      options.userId,
    );

  const existingAddress =
    requireAddress(
      addresses,

      id,

      userId,
    );

  const nextAddresses =
    addresses.filter(
      (address) =>
        address.id !== id,
    );

  // If the deleted address was default,
  // another saved address becomes default.

  const normalizedAddresses =
    normalizeDefaultAddresses(
      nextAddresses,

      userId,

      undefined,

      options.now,
    );

  return {
    addresses:
      normalizedAddresses,

    removedAddress:
      existingAddress,
  };
}

// ==========================================
// SET DEFAULT ADDRESS
// ==========================================

export function setDefaultAddress(
  addresses: readonly Address[],

  id: string,

  options: AddressMutationOptions = {},
): AddressMutationResult {
  const userId =
    normalizeUserId(
      options.userId,
    );

  requireAddress(
    addresses,

    id,

    userId,
  );

  const nextAddresses =
    normalizeDefaultAddresses(
      addresses,

      userId,

      id,

      options.now,
    );

  return {
    addresses:
      nextAddresses,

    address:
      requireAddress(
        nextAddresses,

        id,

        userId,
      ),
  };
}

// ==========================================
// CLEAR USER ADDRESSES
// ==========================================

export function clearUserAddresses(
  addresses: readonly Address[],

  userId?: string,
): Address[] {
  return addresses.filter(
    (address) =>
      !belongsToUser(
        address,

        userId,
      ),
  );
}

// ==========================================
// GET ADDRESS COUNT
// ==========================================

export function getAddressCount(
  addresses: readonly Address[],

  userId?: string,
): number {
  return getAddresses(
    addresses,

    userId,
  ).length;
}

// ==========================================
// CHECK ADDRESS EXISTS
// ==========================================

export function hasAddress(
  addresses: readonly Address[],

  id: string,

  userId?: string,
): boolean {
  return (
    getAddressById(
      addresses,

      id,

      userId,
    ) !== null
  );
}

// ==========================================
// FORMAT ADDRESS
// ==========================================

export function formatAddress(
  address: Address,
): string {
  return [
    address.addressLine1,

    address.addressLine2,

    address.landmark
      ? `Near ${address.landmark}`
      : undefined,

    address.city,

    address.state,

    address.pincode,

    address.country,
  ]
    .filter(Boolean)
    .join(", ");
}

// ==========================================
// ADDRESS SERVICE OBJECT
// ==========================================

export const addressService = {
  generateAddressId,

  normalizePhoneNumber,

  normalizePincode,

  normalizeAddressPayload,

  isValidPhoneNumber,

  isValidPincode,

  isValidAddressType,

  validateAddress,

  assertValidAddress,

  belongsToUser,

  sortAddresses,

  getAddresses,

  getAddressById,

  getDefaultAddress,

  getAddressCount,

  hasAddress,

  createAddress,

  updateAddress,

  deleteAddress,

  setDefaultAddress,

  clearUserAddresses,

  formatAddress,
};

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default addressService;