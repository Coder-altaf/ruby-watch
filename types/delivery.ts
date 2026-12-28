import type {
  DeliveryMethod,
  ShippingChargeType,
} from "@/types/settings";

import type {
  CheckoutPaymentMethod,
} from "@/types/checkout";

// ==========================================
// RE-EXPORT SETTINGS TYPES
// ==========================================

export type {
  DeliveryMethod,
  ShippingChargeType,
} from "@/types/settings";

// ==========================================
// DELIVERY STATUS
// ==========================================

export type DeliveryStatus =
  | "not-required"
  | "estimated"
  | "available"
  | "unavailable";

// ==========================================
// PINCODE VERIFICATION STATUS
// ==========================================

export type PincodeVerificationStatus =
  | "not-checked"
  | "invalid"
  | "serviceable"
  | "not-serviceable";

// ==========================================
// POSTAL LOOKUP STATUS
// ==========================================

export type PostalLookupStatus =
  | "not-checked"
  | "invalid"
  | "valid"
  | "error";

// ==========================================
// DELIVERY COVERAGE
// ==========================================

export type DeliveryCoverageType =
  | "pincode"
  | "state"
  | "country";

export type DeliveryRuleSource =
  | "pincode-rule"
  | "state-rule"
  | "country-rule";

// ==========================================
// DELIVERY ERROR CODES
// ==========================================

export type DeliveryErrorCode =
  | "DELIVERY_DISABLED"
  | "INVALID_SUBTOTAL"
  | "EMPTY_CART"
  | "INVALID_PINCODE"
  | "PINCODE_REQUIRED"
  | "PINCODE_NOT_SERVICEABLE"
  | "PINCODE_VERIFICATION_PENDING"
  | "PINCODE_API_ERROR"
  | "PINCODE_API_TIMEOUT"
  | "PINCODE_NOT_FOUND"
  | "METHOD_UNAVAILABLE"
  | "MINIMUM_ORDER_REQUIRED"
  | "COD_UNAVAILABLE"
  | "COD_MINIMUM_ORDER_REQUIRED"
  | "COD_MAXIMUM_ORDER_EXCEEDED"
  | "UNKNOWN_ERROR";

// ==========================================
// DELIVERY ERROR
// ==========================================

export interface DeliveryError {
  code: DeliveryErrorCode;
  message: string;
}

// ==========================================
// DELIVERY ESTIMATE
// ==========================================

export interface DeliveryEstimate {
  minimumDays: number;
  maximumDays: number;

  earliestDate?: string;
  latestDate?: string;

  label: string;
}

// ==========================================
// DELIVERY LOCATION
// ==========================================

export interface DeliveryLocation {
  pincode: string;

  city: string;

  district?: string;

  state: string;

  country: string;

  locality?: string;
}

// ==========================================
// POSTAL OFFICE
// ==========================================

export interface PostalOffice {
  name: string;

  pincode: string;

  district: string;

  state: string;

  country: string;

  block?: string;

  division?: string;

  region?: string;

  circle?: string;

  branchType?: string;

  deliveryStatus?: string;
}

// ==========================================
// POSTAL API POST OFFICE
// ==========================================

export interface PostalApiPostOffice {
  Name: string;

  Pincode: string;

  District: string;

  State: string;

  Country: string;

  Block?: string | null;

  Division?: string | null;

  Region?: string | null;

  Circle?: string | null;

  BranchType?: string | null;

  DeliveryStatus?: string | null;

  Description?: string | null;
}

// ==========================================
// POSTAL API RESPONSE
// ==========================================

export interface PostalApiResponse {
  Message: string;

  Status: string;

  PostOffice: PostalApiPostOffice[] | null;
}

// ==========================================
// POSTAL LOOKUP SOURCE
// ==========================================

export type PostalLookupSource =
  | "local"
  | "api"
  | "cache";

// ==========================================
// POSTAL LOOKUP RESULT
// ==========================================

export interface PostalLookupResult {
  pincode: string;

  status: PostalLookupStatus;

  isValid: boolean;

  location: DeliveryLocation | null;

  postOffices: PostalOffice[];

  source: PostalLookupSource | null;

  message: string;

  error?: DeliveryError;
}

// ==========================================
// POSTAL LOOKUP OPTIONS
// ==========================================

export interface PostalLookupOptions {
  forceRefresh?: boolean;

  timeout?: number;

  signal?: AbortSignal;
}

// ==========================================
// POSTAL LOOKUP CACHE
// ==========================================

export interface PostalLookupCacheEntry {
  result: PostalLookupResult;

  cachedAt: number;

  expiresAt: number;
}

// ==========================================
// COMMON DELIVERY RULE SETTINGS
// ==========================================

export interface DeliveryRuleSettings {
  id: string;

  isActive: boolean;

  isServiceable: boolean;

  standardDeliveryAvailable: boolean;

  expressDeliveryAvailable: boolean;

  cashOnDeliveryAvailable: boolean;

  freeDeliveryAvailable: boolean;

  deliveryCharge?: number;

  expressDeliveryCharge?: number;

  codCharge?: number;

  freeDeliveryMinAmount?: number;

  estimatedDeliveryMin?: number;

  estimatedDeliveryMax?: number;

  expressEstimatedDeliveryMin?: number;

  expressEstimatedDeliveryMax?: number;
}

// ==========================================
// INDIVIDUAL PINCODE DELIVERY RULE
// ==========================================

export interface PincodeDeliveryRule
  extends DeliveryLocation,
    DeliveryRuleSettings {
  coverageType?: DeliveryCoverageType;

  ruleSource?: DeliveryRuleSource;

  parentRuleId?: string;

  isGenerated?: boolean;
}

// ==========================================
// STATE DELIVERY RULE
// ==========================================

export interface StateDeliveryRule
  extends DeliveryRuleSettings {
  coverageType: "state";

  state: string;

  country: string;

  name?: string;

  description?: string;

  // Empty or undefined means all districts.

  allowedDistricts?: string[];

  excludedDistricts?: string[];

  excludedPincodes?: string[];

  requirePostalVerification?: boolean;

  priority?: number;
}

// ==========================================
// COUNTRY DELIVERY RULE
// ==========================================

export interface CountryDeliveryRule
  extends DeliveryRuleSettings {
  coverageType: "country";

  country: string;

  name?: string;

  description?: string;

  allowedStates?: string[];

  excludedStates?: string[];

  excludedPincodes?: string[];

  requirePostalVerification?: boolean;

  priority?: number;
}

// ==========================================
// DELIVERY COVERAGE RULE
// ==========================================

export type DeliveryCoverageRule =
  | PincodeDeliveryRule
  | StateDeliveryRule
  | CountryDeliveryRule;

// ==========================================
// DELIVERY COVERAGE CONFIGURATION
// ==========================================

export interface DeliveryCoverageSettings {
  isEnabled: boolean;

  enablePincodeRules: boolean;

  enableStateRules: boolean;

  enableCountryRules: boolean;

  requirePostalVerification: boolean;
}

// ==========================================
// PINCODE VERIFICATION RESULT
// ==========================================

export interface PincodeVerificationResult {
  pincode: string;

  status: PincodeVerificationStatus;

  isValid: boolean;

  isServiceable: boolean;

  location: DeliveryLocation | null;

  rule: PincodeDeliveryRule | null;

  standardDeliveryAvailable: boolean;

  expressDeliveryAvailable: boolean;

  cashOnDeliveryAvailable: boolean;

  message: string;

  error?: DeliveryError;

  // Postal API information.

  postalStatus?: PostalLookupStatus;

  postalVerified?: boolean;

  postalLookup?: PostalLookupResult;

  postOffices?: PostalOffice[];

  source?: PostalLookupSource;

  // Delivery coverage information.

  coverageType?: DeliveryCoverageType;

  ruleSource?: DeliveryRuleSource;

  matchedRuleId?: string;
}

// ==========================================
// DELIVERY OPTION
// ==========================================

export interface DeliveryOption {
  id: DeliveryMethod;

  name: string;

  description: string;

  isEnabled: boolean;

  isAvailable: boolean;

  chargeType: ShippingChargeType;

  originalCharge: number;

  deliveryCharge: number | null;

  isFreeDelivery: boolean;

  cashOnDeliveryAvailable: boolean | null;

  estimatedDelivery: DeliveryEstimate | null;

  unavailableReason?: string;
}

// ==========================================
// FREE DELIVERY INFORMATION
// ==========================================

export interface FreeDeliveryInfo {
  isEnabled: boolean;

  isEligible: boolean;

  minimumAmount: number | null;

  currentAmount: number;

  remainingAmount: number | null;

  progress: number | null;

  savings: number;

  message: string;
}

// ==========================================
// CASH ON DELIVERY INFORMATION
// ==========================================

export interface CashOnDeliveryInfo {
  isEnabled: boolean;

  isAvailable: boolean;

  isVerified: boolean;

  charge: number;

  minimumOrderAmount: number;

  maximumOrderAmount: number | null;

  requiresPincodeVerification: boolean;

  message: string;

  error?: DeliveryError;
}

// ==========================================
// DELIVERY CALCULATION INPUT
// ==========================================

export interface DeliveryCalculationInput {
  subtotal: number;

  couponDiscount?: number;

  totalQuantity?: number;

  pincode?: string;

  method?: DeliveryMethod;

  paymentMethod?: CheckoutPaymentMethod | null;

  taxAmount?: number;
}

// ==========================================
// DELIVERY CALCULATION RESULT
// ==========================================

export interface DeliveryCalculationResult {
  status: DeliveryStatus;

  success: boolean;

  method: DeliveryMethod | null;

  methodName: string | null;

  pincode: string | null;

  pincodeVerified: boolean;

  pincodeStatus: PincodeVerificationStatus;

  location: DeliveryLocation | null;

  estimatedDelivery: DeliveryEstimate | null;

  availableMethods: DeliveryOption[];

  subtotal: number;

  couponDiscount: number;

  netSubtotal: number;

  originalDeliveryCharge: number | null;

  deliveryCharge: number | null;

  deliveryDiscount: number;

  isFreeDelivery: boolean;

  cashOnDeliveryAvailable: boolean | null;

  codCharge: number;

  taxAmount: number;

  totalAmount: number | null;

  freeDelivery: FreeDeliveryInfo;

  message: string;

  error: DeliveryError | null;

  // Optional coverage information.

  coverageType?: DeliveryCoverageType;

  ruleSource?: DeliveryRuleSource;

  matchedRuleId?: string;
}

// ==========================================
// DELIVERY SUMMARY
// ==========================================

export interface DeliverySummary {
  subtotal: number;

  couponDiscount: number;

  netSubtotal: number;

  deliveryCharge: number | null;

  deliveryDiscount: number;

  codCharge: number;

  taxAmount: number;

  totalAmount: number | null;

  isFreeDelivery: boolean;
}

// ==========================================
// DELIVERY STATE
// ==========================================

export interface DeliveryState {
  selectedMethod: DeliveryMethod | null;

  pincode: string;

  pincodeStatus: PincodeVerificationStatus;

  location: DeliveryLocation | null;

  verificationResult: PincodeVerificationResult | null;

  availableMethods: DeliveryOption[];

  calculation: DeliveryCalculationResult | null;

  isPincodeChecking: boolean;

  isCalculating: boolean;

  isLoading: boolean;

  error: string | null;

  // Postal lookup state.

  postalStatus?: PostalLookupStatus;

  postalLookup?: PostalLookupResult | null;

  postOffices?: PostalOffice[];

  isPostalLookingUp?: boolean;

  // Coverage state.

  coverageType?: DeliveryCoverageType;

  ruleSource?: DeliveryRuleSource;

  matchedRuleId?: string;
}

// ==========================================
// DELIVERY HANDLERS
// ==========================================

export type DeliveryMethodChangeHandler = (
  method: DeliveryMethod,
) => void;

export type PincodeChangeHandler = (
  pincode: string,
) => void;

export type DeliveryCalculationHandler = (
  result: DeliveryCalculationResult,
) => void;

export type PostalLookupHandler = (
  result: PostalLookupResult,
) => void;

// ==========================================
// POSTAL SERVICE CONTRACT
// ==========================================

export interface PostalServiceContract {
  lookupPincode(
    pincode: string,
    options?: PostalLookupOptions,
  ): Promise<PostalLookupResult>;
}

// ==========================================
// DELIVERY SERVICE CONTRACT
// ==========================================

export interface DeliveryServiceContract {
  calculateDelivery(
    input: DeliveryCalculationInput,
  ): Promise<DeliveryCalculationResult>;

  getDeliveryOptions(
    input: DeliveryCalculationInput,
  ): Promise<DeliveryOption[]>;

  checkPincode(
    pincode: string,
  ): Promise<PincodeVerificationResult>;
}

// ==========================================
// SHIPPING TYPE ALIASES
// ==========================================

export type ShippingOption =
  DeliveryOption;

export type ShippingCalculationInput =
  DeliveryCalculationInput;

export type ShippingCalculationResult =
  DeliveryCalculationResult;

export type ShippingSummary =
  DeliverySummary;