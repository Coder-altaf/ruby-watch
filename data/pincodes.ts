import type {
  PincodeDeliveryRule,
  StateDeliveryRule,
  CountryDeliveryRule,
  DeliveryCoverageSettings,
} from "@/types/delivery";

// ==========================================
// DELIVERY COVERAGE SETTINGS
// ==========================================

export const deliveryCoverageSettings: DeliveryCoverageSettings = {
  isEnabled: true,

  enablePincodeRules: true,

  enableStateRules: true,

  enableCountryRules: false,

  requirePostalVerification: true,
};

// ==========================================
// INDIVIDUAL PINCODE DELIVERY RULES
// ==========================================

// Individual rules have higher priority
// than state and country delivery rules.

export const pincodes: PincodeDeliveryRule[] = [
  // ========================================
  // RANCHI
  // ========================================

  {
    id: "pincode-001",

    pincode: "834001",

    city: "Ranchi",

    district: "Ranchi",

    state: "Jharkhand",

    country: "India",

    coverageType: "pincode",

    ruleSource: "pincode-rule",

    isActive: true,

    isServiceable: true,

    standardDeliveryAvailable: true,

    expressDeliveryAvailable: true,

    cashOnDeliveryAvailable: true,

    freeDeliveryAvailable: true,

    estimatedDeliveryMin: 2,

    estimatedDeliveryMax: 5,

    expressEstimatedDeliveryMin: 1,

    expressEstimatedDeliveryMax: 2,
  },

  // ========================================
  // BOKARO
  // ========================================

  {
    id: "pincode-002",

    pincode: "827001",

    city: "Bokaro",

    district: "Bokaro",

    state: "Jharkhand",

    country: "India",

    coverageType: "pincode",

    ruleSource: "pincode-rule",

    isActive: true,

    isServiceable: true,

    standardDeliveryAvailable: true,

    expressDeliveryAvailable: false,

    cashOnDeliveryAvailable: true,

    freeDeliveryAvailable: true,

    estimatedDeliveryMin: 3,

    estimatedDeliveryMax: 6,
  },

  // ========================================
  // PATNA
  // ========================================

  {
    id: "pincode-003",

    pincode: "800001",

    city: "Patna",

    district: "Patna",

    state: "Bihar",

    country: "India",

    coverageType: "pincode",

    ruleSource: "pincode-rule",

    isActive: true,

    isServiceable: true,

    standardDeliveryAvailable: true,

    expressDeliveryAvailable: true,

    cashOnDeliveryAvailable: true,

    freeDeliveryAvailable: true,

    estimatedDeliveryMin: 3,

    estimatedDeliveryMax: 7,

    expressEstimatedDeliveryMin: 1,

    expressEstimatedDeliveryMax: 3,
  },

  // ========================================
  // NEW DELHI
  // ========================================

  {
    id: "pincode-004",

    pincode: "110001",

    city: "New Delhi",

    state: "Delhi",

    country: "India",

    coverageType: "pincode",

    ruleSource: "pincode-rule",

    isActive: true,

    isServiceable: true,

    standardDeliveryAvailable: true,

    expressDeliveryAvailable: true,

    cashOnDeliveryAvailable: true,

    freeDeliveryAvailable: true,

    estimatedDeliveryMin: 4,

    estimatedDeliveryMax: 7,

    expressEstimatedDeliveryMin: 2,

    expressEstimatedDeliveryMax: 3,
  },

  // ========================================
  // MUMBAI
  // ========================================

  {
    id: "pincode-005",

    pincode: "400001",

    city: "Mumbai",

    state: "Maharashtra",

    country: "India",

    coverageType: "pincode",

    ruleSource: "pincode-rule",

    isActive: true,

    isServiceable: true,

    standardDeliveryAvailable: true,

    expressDeliveryAvailable: true,

    cashOnDeliveryAvailable: false,

    freeDeliveryAvailable: true,

    estimatedDeliveryMin: 4,

    estimatedDeliveryMax: 8,

    expressEstimatedDeliveryMin: 2,

    expressEstimatedDeliveryMax: 4,
  },

  // ========================================
  // KOLKATA
  // ========================================

  {
    id: "pincode-006",

    pincode: "700001",

    city: "Kolkata",

    state: "West Bengal",

    country: "India",

    coverageType: "pincode",

    ruleSource: "pincode-rule",

    isActive: true,

    isServiceable: true,

    standardDeliveryAvailable: true,

    expressDeliveryAvailable: true,

    cashOnDeliveryAvailable: true,

    freeDeliveryAvailable: true,

    estimatedDeliveryMin: 3,

    estimatedDeliveryMax: 6,

    expressEstimatedDeliveryMin: 1,

    expressEstimatedDeliveryMax: 3,
  },

  // ========================================
  // BENGALURU
  // ========================================

  {
    id: "pincode-007",

    pincode: "560001",

    city: "Bengaluru",

    state: "Karnataka",

    country: "India",

    coverageType: "pincode",

    ruleSource: "pincode-rule",

    isActive: true,

    isServiceable: true,

    standardDeliveryAvailable: true,

    expressDeliveryAvailable: true,

    cashOnDeliveryAvailable: false,

    freeDeliveryAvailable: true,

    estimatedDeliveryMin: 4,

    estimatedDeliveryMax: 8,

    expressEstimatedDeliveryMin: 2,

    expressEstimatedDeliveryMax: 4,
  },

  // ========================================
  // HYDERABAD
  // ========================================

  {
    id: "pincode-008",

    pincode: "500001",

    city: "Hyderabad",

    state: "Telangana",

    country: "India",

    coverageType: "pincode",

    ruleSource: "pincode-rule",

    isActive: true,

    isServiceable: true,

    standardDeliveryAvailable: true,

    expressDeliveryAvailable: false,

    cashOnDeliveryAvailable: true,

    freeDeliveryAvailable: true,

    estimatedDeliveryMin: 4,

    estimatedDeliveryMax: 8,
  },

  // ========================================
  // PUNE
  // ========================================

  {
    id: "pincode-009",

    pincode: "411001",

    city: "Pune",

    state: "Maharashtra",

    country: "India",

    coverageType: "pincode",

    ruleSource: "pincode-rule",

    isActive: true,

    isServiceable: true,

    standardDeliveryAvailable: true,

    expressDeliveryAvailable: true,

    cashOnDeliveryAvailable: true,

    freeDeliveryAvailable: true,

    estimatedDeliveryMin: 4,

    estimatedDeliveryMax: 7,

    expressEstimatedDeliveryMin: 2,

    expressEstimatedDeliveryMax: 4,
  },

  // ========================================
  // CHENNAI
  // ========================================

  {
    id: "pincode-010",

    pincode: "600001",

    city: "Chennai",

    state: "Tamil Nadu",

    country: "India",

    coverageType: "pincode",

    ruleSource: "pincode-rule",

    isActive: true,

    isServiceable: true,

    standardDeliveryAvailable: true,

    expressDeliveryAvailable: false,

    cashOnDeliveryAvailable: false,

    freeDeliveryAvailable: true,

    estimatedDeliveryMin: 5,

    estimatedDeliveryMax: 9,
  },

  // ========================================
  // DHANBAD
  // ========================================

  {
    id: "pincode-011",

    pincode: "828305",

    city: "Dhanbad",

    district: "Dhanbad",

    state: "Jharkhand",

    country: "India",

    coverageType: "pincode",

    ruleSource: "pincode-rule",

    isActive: true,

    isServiceable: true,

    standardDeliveryAvailable: true,

    expressDeliveryAvailable: true,

    cashOnDeliveryAvailable: true,

    freeDeliveryAvailable: true,

    estimatedDeliveryMin: 2,

    estimatedDeliveryMax: 5,

    expressEstimatedDeliveryMin: 1,

    expressEstimatedDeliveryMax: 2,
  },
];

// ==========================================
// JHARKHAND DISTRICTS
// ==========================================

// District reference data.
// State-wide coverage does not depend
// on matching these district names.

export const jharkhandDistricts: string[] = [
  "Bokaro",
  "Chatra",
  "Deoghar",
  "Dhanbad",
  "Dumka",
  "East Singhbhum",
  "Garhwa",
  "Giridih",
  "Godda",
  "Gumla",
  "Hazaribagh",
  "Jamtara",
  "Khunti",
  "Koderma",
  "Latehar",
  "Lohardaga",
  "Pakur",
  "Palamu",
  "Ramgarh",
  "Ranchi",
  "Sahibganj",
  "Seraikela-Kharsawan",
  "Simdega",
  "West Singhbhum",
];

// ==========================================
// KOLKATA DISTRICTS
// ==========================================

export const kolkataDistricts: string[] = [
  "Kolkata",
  "Calcutta",
];

// ==========================================
// STATE-BASED DELIVERY RULES
// ==========================================

// Development/demo coverage configuration.
// Replace with verified courier coverage
// before production deployment.

export const stateDeliveryRules: StateDeliveryRule[] = [
  // ========================================
  // JHARKHAND - ALL DISTRICTS
  // ========================================

  {
    id: "state-delivery-001",

    coverageType: "state",

    name: "Jharkhand Delivery",

    description:
      "Delivery across all postal-verified pincodes in Jharkhand.",

    state: "Jharkhand",

    country: "India",

    isActive: true,

    isServiceable: true,

    requirePostalVerification: true,

    // Empty means all districts.

    allowedDistricts: [],

    excludedDistricts: [],

    excludedPincodes: [],

    standardDeliveryAvailable: true,

    expressDeliveryAvailable: false,

    cashOnDeliveryAvailable: true,

    freeDeliveryAvailable: true,

    estimatedDeliveryMin: 2,

    estimatedDeliveryMax: 6,

    expressEstimatedDeliveryMin: 1,

    expressEstimatedDeliveryMax: 3,

    priority: 100,
  },

  // ========================================
  // WEST BENGAL - KOLKATA ONLY
  // ========================================

  {
    id: "state-delivery-002",

    coverageType: "state",

    name: "Kolkata Delivery",

    description:
      "Delivery across postal-verified pincodes in Kolkata district.",

    state: "West Bengal",

    country: "India",

    isActive: true,

    isServiceable: true,

    requirePostalVerification: true,

    allowedDistricts: [
      ...kolkataDistricts,
    ],

    excludedDistricts: [],

    excludedPincodes: [],

    standardDeliveryAvailable: true,

    expressDeliveryAvailable: false,

    cashOnDeliveryAvailable: true,

    freeDeliveryAvailable: true,

    estimatedDeliveryMin: 3,

    estimatedDeliveryMax: 7,

    expressEstimatedDeliveryMin: 2,

    expressEstimatedDeliveryMax: 4,

    priority: 90,
  },
];

// ==========================================
// COUNTRY-BASED DELIVERY RULES
// ==========================================

// Reserved for future All India delivery.
// Disabled by default.

export const countryDeliveryRules: CountryDeliveryRule[] = [
  {
    id: "country-delivery-001",

    coverageType: "country",

    name: "All India Delivery",

    description:
      "Future delivery coverage across India.",

    country: "India",

    isActive: false,

    isServiceable: false,

    requirePostalVerification: true,

    allowedStates: [],

    excludedStates: [],

    excludedPincodes: [],

    standardDeliveryAvailable: true,

    expressDeliveryAvailable: false,

    cashOnDeliveryAvailable: true,

    freeDeliveryAvailable: true,

    estimatedDeliveryMin: 4,

    estimatedDeliveryMax: 9,

    priority: 10,
  },
];

// ==========================================
// DELIVERY COVERAGE CONFIGURATION
// ==========================================

export const deliveryCoverage = {
  settings: deliveryCoverageSettings,

  pincodeRules: pincodes,

  stateRules: stateDeliveryRules,

  countryRules: countryDeliveryRules,
};

// ==========================================
// BACKWARD COMPATIBILITY
// ==========================================

export const allPincodes = pincodes;

export const pincodeRules = pincodes;

export const allStateDeliveryRules =
  stateDeliveryRules;

export const allCountryDeliveryRules =
  countryDeliveryRules;

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default pincodes;