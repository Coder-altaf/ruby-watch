export type AddressType = "home" | "office" | "other";

// ==========================================
// ADDRESS
// ==========================================

export interface Address {
  id: string;
  userId?: string;

  fullName: string;
  phone: string;
  alternatePhone?: string;

  addressLine1: string;
  addressLine2?: string;

  landmark?: string;

  city: string;
  state: string;
  pincode: string;
  country: string;

  type: AddressType;

  isDefault: boolean;

  createdAt: string;
  updatedAt?: string;
}

// ==========================================
// CREATE ADDRESS PAYLOAD
// ==========================================

export interface CreateAddressPayload {
  userId?: string;

  fullName: string;
  phone: string;
  alternatePhone?: string;

  addressLine1: string;
  addressLine2?: string;

  landmark?: string;

  city: string;
  state: string;
  pincode: string;
  country?: string;

  type: AddressType;

  isDefault?: boolean;
}

// ==========================================
// UPDATE ADDRESS PAYLOAD
// ==========================================

export interface UpdateAddressPayload {
  id: string;

  data: Partial<
    Omit<CreateAddressPayload, "userId">
  >;
}

// ==========================================
// ADDRESS STATE
// ==========================================

export interface AddressState {
  addresses: Address[];

  selectedAddressId: string | null;

  loading: boolean;

  error: string | null;

  successMessage: string | null;
}