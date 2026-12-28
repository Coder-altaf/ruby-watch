import {
  pincodes,
  stateDeliveryRules,
  countryDeliveryRules,
  deliveryCoverageSettings,
} from "@/data/pincodes";

import type {
  DeliveryMethod,
  DeliveryLocation,
  DeliveryError,
  DeliveryRuleSource,
  StateDeliveryRule,
  CountryDeliveryRule,
  PincodeDeliveryRule,
  PincodeVerificationStatus,
  PincodeVerificationResult,
  PostalOffice,
  PostalApiResponse,
  PostalApiPostOffice,
  PostalLookupResult,
  PostalLookupOptions,
  PostalLookupCacheEntry,
} from "@/types/delivery";

// ==========================================
// POSTAL API CONFIGURATION
// ==========================================

const POSTAL_API_URL = (
  process.env.NEXT_PUBLIC_POSTAL_API_URL ||
  "https://api.postalpincode.in/pincode"
).replace(/\/+$/, "");

const DEFAULT_TIMEOUT = 10000;

const CACHE_DURATION = 24 * 60 * 60 * 1000;

const MAX_CACHE_SIZE = 500;

// ==========================================
// CACHE
// ==========================================

const postalCache = new Map<
  string,
  PostalLookupCacheEntry
>();

// ==========================================
// NORMALIZATION
// ==========================================

export function normalizePincode(
  pincode: string,
): string {
  return pincode.trim();
}

function normalizeText(
  value?: string | null,
): string {
  return (value ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

function normalizeDistrict(
  value?: string | null,
): string {
  const district = normalizeText(value);

  if (district === "calcutta") {
    return "kolkata";
  }

  return district;
}

export function isValidPincode(
  pincode: string,
): boolean {
  return /^[1-9]\d{5}$/.test(
    normalizePincode(pincode),
  );
}

// ==========================================
// POSTAL CACHE HELPERS
// ==========================================

function clonePostalResult(
  result: PostalLookupResult,
): PostalLookupResult {
  return {
    ...result,

    location: result.location
      ? { ...result.location }
      : null,

    postOffices: result.postOffices.map(
      (office) => ({ ...office }),
    ),

    ...(result.error
      ? { error: { ...result.error } }
      : {}),
  };
}

export function getCachedPostalLookup(
  pincode: string,
): PostalLookupResult | null {
  const code = normalizePincode(pincode);

  const entry = postalCache.get(code);

  if (!entry) {
    return null;
  }

  if (Date.now() >= entry.expiresAt) {
    postalCache.delete(code);

    return null;
  }

  return {
    ...clonePostalResult(entry.result),

    source: "cache",
  };
}

function savePostalCache(
  result: PostalLookupResult,
): void {
  if (
    !result.isValid ||
    result.status !== "valid"
  ) {
    return;
  }

  const now = Date.now();

  postalCache.delete(result.pincode);

  if (postalCache.size >= MAX_CACHE_SIZE) {
    const oldestKey =
      postalCache.keys().next().value;

    if (oldestKey !== undefined) {
      postalCache.delete(oldestKey);
    }
  }

  postalCache.set(result.pincode, {
    result: clonePostalResult(result),

    cachedAt: now,

    expiresAt: now + CACHE_DURATION,
  });
}

export function clearPostalCache(
  pincode?: string,
): void {
  if (pincode !== undefined) {
    postalCache.delete(
      normalizePincode(pincode),
    );

    return;
  }

  postalCache.clear();
}

// ==========================================
// INDIVIDUAL PINCODE RULES
// ==========================================

export function getAllPincodes():
  PincodeDeliveryRule[] {
  return pincodes.map(
    (item) => ({ ...item }),
  );
}

export function getActivePincodes():
  PincodeDeliveryRule[] {
  return getAllPincodes().filter(
    (item) => item.isActive,
  );
}

export function getServiceablePincodes():
  PincodeDeliveryRule[] {
  return getActivePincodes().filter(
    (item) =>
      item.isServiceable &&
      (
        item.standardDeliveryAvailable ||
        item.expressDeliveryAvailable
      ),
  );
}

function getIndividualPincodeRule(
  pincode: string,
): PincodeDeliveryRule | null {
  const code = normalizePincode(pincode);

  const result = pincodes.find(
    (item) => item.pincode === code,
  );

  return result ? { ...result } : null;
}

// ==========================================
// STATE DELIVERY RULES
// ==========================================

export function getAllStateDeliveryRules():
  StateDeliveryRule[] {
  return stateDeliveryRules.map(
    (item) => ({
      ...item,

      ...(item.allowedDistricts
        ? {
            allowedDistricts: [
              ...item.allowedDistricts,
            ],
          }
        : {}),

      ...(item.excludedDistricts
        ? {
            excludedDistricts: [
              ...item.excludedDistricts,
            ],
          }
        : {}),

      ...(item.excludedPincodes
        ? {
            excludedPincodes: [
              ...item.excludedPincodes,
            ],
          }
        : {}),
    }),
  );
}

export function getActiveStateDeliveryRules():
  StateDeliveryRule[] {
  return getAllStateDeliveryRules()
    .filter((item) => item.isActive)
    .sort(
      (a, b) =>
        (b.priority ?? 0) -
        (a.priority ?? 0),
    );
}

// ==========================================
// COUNTRY DELIVERY RULES
// ==========================================

export function getAllCountryDeliveryRules():
  CountryDeliveryRule[] {
  return countryDeliveryRules.map(
    (item) => ({
      ...item,

      ...(item.allowedStates
        ? {
            allowedStates: [
              ...item.allowedStates,
            ],
          }
        : {}),

      ...(item.excludedStates
        ? {
            excludedStates: [
              ...item.excludedStates,
            ],
          }
        : {}),

      ...(item.excludedPincodes
        ? {
            excludedPincodes: [
              ...item.excludedPincodes,
            ],
          }
        : {}),
    }),
  );
}

export function getActiveCountryDeliveryRules():
  CountryDeliveryRule[] {
  return getAllCountryDeliveryRules()
    .filter((item) => item.isActive)
    .sort(
      (a, b) =>
        (b.priority ?? 0) -
        (a.priority ?? 0),
    );
}

// ==========================================
// CREATE DYNAMIC PINCODE RULE
// ==========================================

function createDynamicPincodeRule(
  location: DeliveryLocation,

  rule: StateDeliveryRule | CountryDeliveryRule,

  source: DeliveryRuleSource,
): PincodeDeliveryRule {
  return {
    ...rule,

    ...location,

    id: `${rule.id}-${location.pincode}`,

    parentRuleId: rule.id,

    coverageType: rule.coverageType,

    ruleSource: source,

    isGenerated: true,
  };
}

// ==========================================
// CREATE BLOCKED COVERAGE RULE
// ==========================================

function createBlockedCoverageRule(
  location: DeliveryLocation,

  rule: StateDeliveryRule | CountryDeliveryRule,

  source: DeliveryRuleSource,
): PincodeDeliveryRule {
  return {
    ...createDynamicPincodeRule(
      location,
      rule,
      source,
    ),

    isServiceable: false,

    standardDeliveryAvailable: false,

    expressDeliveryAvailable: false,

    cashOnDeliveryAvailable: false,

    freeDeliveryAvailable: false,
  };
}

// ==========================================
// RESOLVE STATE DELIVERY RULE
// ==========================================

export function resolveStateDeliveryRule(
  location: DeliveryLocation,
): PincodeDeliveryRule | null {
  if (
    !deliveryCoverageSettings.isEnabled ||
    !deliveryCoverageSettings.enableStateRules
  ) {
    return null;
  }

  const state = normalizeText(location.state);

  const country = normalizeText(
    location.country,
  );

  const district = normalizeDistrict(
    location.district || location.city,
  );

  const code = normalizePincode(
    location.pincode,
  );

  for (
    const rule of getActiveStateDeliveryRules()
  ) {
    // Match state and country.

    if (
      normalizeText(rule.state) !== state ||
      normalizeText(rule.country) !== country
    ) {
      continue;
    }

    const allowedDistricts = (
      rule.allowedDistricts ?? []
    ).map(normalizeDistrict);

    const excludedDistricts = (
      rule.excludedDistricts ?? []
    ).map(normalizeDistrict);

    const excludedPincodes = (
      rule.excludedPincodes ?? []
    ).map(normalizePincode);

    // Restrict coverage to allowed districts.
    // Empty list means all districts.

    if (
      allowedDistricts.length > 0 &&
      !allowedDistricts.includes(district)
    ) {
      continue;
    }

    // Explicit exclusions block delivery.

    if (
      excludedDistricts.includes(district) ||
      excludedPincodes.includes(code)
    ) {
      return createBlockedCoverageRule(
        location,
        rule,
        "state-rule",
      );
    }

    // Generate rule using verified location.

    return createDynamicPincodeRule(
      location,
      rule,
      "state-rule",
    );
  }

  return null;
}

// ==========================================
// RESOLVE COUNTRY DELIVERY RULE
// ==========================================

export function resolveCountryDeliveryRule(
  location: DeliveryLocation,
): PincodeDeliveryRule | null {
  if (
    !deliveryCoverageSettings.isEnabled ||
    !deliveryCoverageSettings.enableCountryRules
  ) {
    return null;
  }

  const country = normalizeText(
    location.country,
  );

  const state = normalizeText(location.state);

  const code = normalizePincode(
    location.pincode,
  );

  for (
    const rule of getActiveCountryDeliveryRules()
  ) {
    if (
      normalizeText(rule.country) !== country
    ) {
      continue;
    }

    const allowedStates = (
      rule.allowedStates ?? []
    ).map(normalizeText);

    const excludedStates = (
      rule.excludedStates ?? []
    ).map(normalizeText);

    const excludedPincodes = (
      rule.excludedPincodes ?? []
    ).map(normalizePincode);

    if (
      allowedStates.length > 0 &&
      !allowedStates.includes(state)
    ) {
      continue;
    }

    if (
      excludedStates.includes(state) ||
      excludedPincodes.includes(code)
    ) {
      return createBlockedCoverageRule(
        location,
        rule,
        "country-rule",
      );
    }

    return createDynamicPincodeRule(
      location,
      rule,
      "country-rule",
    );
  }

  return null;
}

// ==========================================
// RESOLVE DELIVERY COVERAGE
// ==========================================

export function resolveDeliveryRule(
  pincode: string,

  location?: DeliveryLocation | null,
): PincodeDeliveryRule | null {
  if (
    !deliveryCoverageSettings.isEnabled
  ) {
    return null;
  }

  const code = normalizePincode(pincode);

  if (!isValidPincode(code)) {
    return null;
  }

  // PRIORITY 01
  // Individual pincode rules.

  if (
    deliveryCoverageSettings.enablePincodeRules
  ) {
    const individualRule =
      getIndividualPincodeRule(code);

    if (individualRule) {
      return {
        ...individualRule,

        ...(location &&
        location.pincode === code
          ? location
          : {}),

        coverageType: "pincode",

        ruleSource: "pincode-rule",

        isGenerated: false,
      };
    }
  }

  // Dynamic coverage requires a location
  // obtained from the postal lookup.

  if (
    !location ||
    location.pincode !== code
  ) {
    return null;
  }

  // PRIORITY 02
  // State delivery rules.

  const stateRule =
    resolveStateDeliveryRule(location);

  if (stateRule) {
    return stateRule;
  }

  // PRIORITY 03
  // Country delivery rules.

  const countryRule =
    resolveCountryDeliveryRule(location);

  if (countryRule) {
    return countryRule;
  }

  return null;
}

// ==========================================
// GET PINCODE BY CODE
// ==========================================

export function getPincodeByCode(
  pincode: string,
): PincodeDeliveryRule | null {
  const code = normalizePincode(pincode);

  const cachedPostal =
    getCachedPostalLookup(code);

  return resolveDeliveryRule(
    code,
    cachedPostal?.location ?? null,
  );
}

// ==========================================
// GET PINCODE BY ID
// ==========================================

export function getPincodeById(
  id: string,
): PincodeDeliveryRule | null {
  const result = pincodes.find(
    (item) => item.id === id,
  );

  if (result) {
    return { ...result };
  }

  // Search generated rules from verified cache.

  for (const code of postalCache.keys()) {
    const rule = getPincodeByCode(code);

    if (rule?.id === id) {
      return rule;
    }
  }

  return null;
}

// ==========================================
// GET PINCODES BY STATE
// ==========================================

export function getPincodesByState(
  state: string,
): PincodeDeliveryRule[] {
  const query = normalizeText(state);

  return getActivePincodes().filter(
    (item) =>
      normalizeText(item.state) === query,
  );
}

// ==========================================
// GET PINCODES BY CITY
// ==========================================

export function getPincodesByCity(
  city: string,
): PincodeDeliveryRule[] {
  const query = normalizeText(city);

  return getActivePincodes().filter(
    (item) =>
      normalizeText(item.city) === query,
  );
}

// ==========================================
// SEARCH PINCODES
// ==========================================

export function searchPincodes(
  query: string,
): PincodeDeliveryRule[] {
  const search = normalizeText(query);

  if (!search) {
    return getActivePincodes();
  }

  return getActivePincodes().filter(
    (item) =>
      item.pincode.includes(search) ||
      normalizeText(item.city).includes(search) ||
      normalizeText(item.state).includes(search) ||
      normalizeText(item.district).includes(search),
  );
}

// ==========================================
// CREATE POSTAL FAILURE RESULT
// ==========================================

function createPostalFailure(
  pincode: string,

  status: PostalLookupResult["status"],

  error: DeliveryError,
): PostalLookupResult {
  return {
    pincode,

    status,

    isValid: false,

    location: null,

    postOffices: [],

    source: null,

    message: error.message,

    error,
  };
}

// ==========================================
// NORMALIZE POSTAL OFFICE
// ==========================================

function normalizePostalOffice(
  office: PostalApiPostOffice,
): PostalOffice {
  return {
    name: office.Name?.trim() ?? "",

    pincode: office.Pincode?.trim() ?? "",

    district: office.District?.trim() ?? "",

    state: office.State?.trim() ?? "",

    country: office.Country?.trim() ?? "",

    ...(office.Block
      ? { block: office.Block.trim() }
      : {}),

    ...(office.Division
      ? { division: office.Division.trim() }
      : {}),

    ...(office.Region
      ? { region: office.Region.trim() }
      : {}),

    ...(office.Circle
      ? { circle: office.Circle.trim() }
      : {}),

    ...(office.BranchType
      ? {
          branchType:
            office.BranchType.trim(),
        }
      : {}),

    ...(office.DeliveryStatus
      ? {
          deliveryStatus:
            office.DeliveryStatus.trim(),
        }
      : {}),
  };
}

// ==========================================
// POSTAL API LOOKUP
// ==========================================

export async function lookupPincode(
  pincode: string,

  options: PostalLookupOptions = {},
): Promise<PostalLookupResult> {
  const code = normalizePincode(pincode);

  if (!code) {
    return createPostalFailure(
      code,

      "not-checked",

      {
        code: "PINCODE_REQUIRED",

        message:
          "Please enter your delivery pincode.",
      },
    );
  }

  if (!isValidPincode(code)) {
    return createPostalFailure(
      code,

      "invalid",

      {
        code: "INVALID_PINCODE",

        message:
          "Please enter a valid six-digit Indian pincode.",
      },
    );
  }

  if (options.signal?.aborted) {
    return createPostalFailure(
      code,

      "error",

      {
        code: "PINCODE_API_ERROR",

        message:
          "Pincode verification was cancelled.",
      },
    );
  }

  // Return cached result.

  if (!options.forceRefresh) {
    const cached =
      getCachedPostalLookup(code);

    if (cached) {
      return cached;
    }
  }

  // Setup timeout and cancellation.

  const controller =
    new AbortController();

  const requestedTimeout =
    options.timeout ?? DEFAULT_TIMEOUT;

  const timeout = Number.isFinite(
    requestedTimeout,
  )
    ? Math.min(
        60000,
        Math.max(1000, requestedTimeout),
      )
    : DEFAULT_TIMEOUT;

  let timedOut = false;

  const timeoutId = setTimeout(() => {
    timedOut = true;

    controller.abort();
  }, timeout);

  const abortHandler = () => {
    controller.abort();
  };

  options.signal?.addEventListener(
    "abort",
    abortHandler,
    { once: true },
  );

  try {
    const response = await fetch(
      `${POSTAL_API_URL}/${encodeURIComponent(code)}`,

      {
        method: "GET",

        headers: {
          Accept: "application/json",
        },

        cache: "no-store",

        signal: controller.signal,
      },
    );

    if (!response.ok) {
      throw new Error(
        `Postal API returned HTTP ${response.status}.`,
      );
    }

    const data: unknown =
      await response.json();

    if (
      !Array.isArray(data) ||
      data.length === 0 ||
      !data[0] ||
      typeof data[0] !== "object"
    ) {
      throw new Error(
        "Invalid postal API response.",
      );
    }

    const payload =
      data[0] as PostalApiResponse;

    const status = normalizeText(
      payload.Status,
    );

    // Handle missing postal records.

    if (status !== "success") {
      const message =
        payload.Message ?? "";

      if (
        /no records? found|no post office|not found/i.test(
          message,
        )
      ) {
        return createPostalFailure(
          code,

          "invalid",

          {
            code: "PINCODE_NOT_FOUND",

            message:
              "This pincode could not be found. Please check and try again.",
          },
        );
      }

      throw new Error(
        message ||
          "Postal verification failed.",
      );
    }

    if (
      !Array.isArray(payload.PostOffice)
    ) {
      throw new Error(
        "Postal office data is unavailable.",
      );
    }

    // Normalize and validate offices.

    const postOffices =
      payload.PostOffice
        .filter(
          (office) =>
            office &&
            typeof office === "object",
        )
        .map(normalizePostalOffice)
        .filter(
          (office) =>
            office.pincode === code &&
            Boolean(office.name) &&
            Boolean(office.district) &&
            Boolean(office.state) &&
            normalizeText(office.country) ===
              "india",
        );

    if (postOffices.length === 0) {
      throw new Error(
        "No matching postal office data was returned.",
      );
    }

    // Prefer head office or sub office.

    const primaryOffice =
      postOffices.find(
        (office) =>
          normalizeText(office.branchType) ===
          "head post office",
      ) ??
      postOffices.find(
        (office) =>
          normalizeText(office.branchType) ===
          "sub post office",
      ) ??
      postOffices[0]!;

    const location: DeliveryLocation = {
      pincode: code,

      city: primaryOffice.district,

      district: primaryOffice.district,

      state: primaryOffice.state,

      country: "India",
    };

    const result: PostalLookupResult = {
      pincode: code,

      status: "valid",

      isValid: true,

      location,

      postOffices,

      source: "api",

      message:
        `Pincode verified for ${location.city}, ${location.state}.`,
    };

    savePostalCache(result);

    return clonePostalResult(result);
  } catch (error) {
    if (timedOut) {
      return createPostalFailure(
        code,

        "error",

        {
          code: "PINCODE_API_TIMEOUT",

          message:
            "Pincode verification timed out. Please try again.",
        },
      );
    }

    return createPostalFailure(
      code,

      "error",

      {
        code: "PINCODE_API_ERROR",

        message: controller.signal.aborted
          ? "Pincode verification was cancelled."
          : error instanceof Error
            ? error.message
            : "Unable to verify pincode. Please try again.",
      },
    );
  } finally {
    clearTimeout(timeoutId);

    options.signal?.removeEventListener(
      "abort",
      abortHandler,
    );
  }
}

// ==========================================
// CREATE DELIVERY LOCATION
// ==========================================

function createLocation(
  rule: PincodeDeliveryRule,
): DeliveryLocation {
  return {
    pincode: rule.pincode,

    city: rule.city,

    state: rule.state,

    country: rule.country,

    ...(rule.district !== undefined
      ? { district: rule.district }
      : {}),

    ...(rule.locality !== undefined
      ? { locality: rule.locality }
      : {}),
  };
}

// ==========================================
// CREATE FAILED VERIFICATION RESULT
// ==========================================

function createFailedResult(
  pincode: string,

  status: PincodeVerificationStatus,

  isValid: boolean,

  error: DeliveryError,

  rule: PincodeDeliveryRule | null = null,

  location: DeliveryLocation | null = null,
): PincodeVerificationResult {
  return {
    pincode,

    status,

    isValid,

    isServiceable: false,

    location:
      location ??
      (rule ? createLocation(rule) : null),

    rule,

    standardDeliveryAvailable: false,

    expressDeliveryAvailable: false,

    cashOnDeliveryAvailable: false,

    message: error.message,

    error,

    ...(rule?.coverageType
      ? { coverageType: rule.coverageType }
      : {}),

    ...(rule?.ruleSource
      ? { ruleSource: rule.ruleSource }
      : {}),

    ...(rule
      ? {
          matchedRuleId:
            rule.parentRuleId ?? rule.id,
        }
      : {}),
  };
}

// ==========================================
// CREATE SERVICEABILITY RESULT
// ==========================================

function createVerificationResult(
  pincode: string,

  rule: PincodeDeliveryRule | null,

  location: DeliveryLocation | null = null,
): PincodeVerificationResult {
  if (!rule) {
    return createFailedResult(
      pincode,

      "not-serviceable",

      true,

      {
        code: "PINCODE_NOT_SERVICEABLE",

        message: location
          ? `Delivery is currently unavailable in ${location.city}, ${location.state}.`
          : "Delivery is not available for this pincode in our current service area.",
      },

      null,

      location,
    );
  }

  if (
    !rule.isActive ||
    !rule.isServiceable ||
    (
      !rule.standardDeliveryAvailable &&
      !rule.expressDeliveryAvailable
    )
  ) {
    return createFailedResult(
      pincode,

      "not-serviceable",

      true,

      {
        code: "PINCODE_NOT_SERVICEABLE",

        message:
          "Delivery is currently unavailable for this pincode.",
      },

      rule,

      location,
    );
  }

  return {
    pincode,

    status: "serviceable",

    isValid: true,

    isServiceable: true,

    location:
      location ?? createLocation(rule),

    rule,

    standardDeliveryAvailable:
      rule.standardDeliveryAvailable,

    expressDeliveryAvailable:
      rule.expressDeliveryAvailable,

    cashOnDeliveryAvailable:
      rule.cashOnDeliveryAvailable,

    message:
      `Delivery available in ${location?.city ?? rule.city}, ${location?.state ?? rule.state}.`,

    coverageType:
      rule.coverageType ?? "pincode",

    ruleSource:
      rule.ruleSource ?? "pincode-rule",

    matchedRuleId:
      rule.parentRuleId ?? rule.id,
  };
}

// ==========================================
// SYNCHRONOUS PINCODE VERIFICATION
// ==========================================

export function verifyPincode(
  pincode: string,
): PincodeVerificationResult {
  const code = normalizePincode(pincode);

  if (!code) {
    return createFailedResult(
      code,

      "not-checked",

      false,

      {
        code: "PINCODE_REQUIRED",

        message:
          "Please enter your delivery pincode.",
      },
    );
  }

  if (!isValidPincode(code)) {
    return createFailedResult(
      code,

      "invalid",

      false,

      {
        code: "INVALID_PINCODE",

        message:
          "Please enter a valid six-digit Indian pincode.",
      },
    );
  }

  const postal =
    getCachedPostalLookup(code);

  // Synchronous verification can only use
  // configured rules or cached postal data.

  if (
    !postal?.location &&
    deliveryCoverageSettings.requirePostalVerification
  ) {
    return createFailedResult(
      code,

      "not-checked",

      true,

      {
        code: "PINCODE_VERIFICATION_PENDING",

        message:
          "Please verify your pincode first.",
      },
    );
  }

  const rule = resolveDeliveryRule(
    code,

    postal?.location ?? null,
  );

  const result = createVerificationResult(
    code,

    rule,

    postal?.location ?? null,
  );

  if (!postal) {
    return result;
  }

  return {
    ...result,

    postalStatus: postal.status,

    postalVerified: postal.isValid,

    postalLookup: postal,

    postOffices: postal.postOffices,

    ...(postal.source
      ? { source: postal.source }
      : {}),
  };
}

// ==========================================
// ASYNCHRONOUS PINCODE VERIFICATION
// ==========================================

export async function checkPincode(
  pincode: string,

  options: PostalLookupOptions = {},
): Promise<PincodeVerificationResult> {
  const code = normalizePincode(pincode);

  if (
    !code ||
    !isValidPincode(code)
  ) {
    return verifyPincode(code);
  }

  // STEP 01
  // Verify pincode using postal API.

  const postal =
    await lookupPincode(code, options);

  // STEP 02
  // Handle invalid pincode.

  if (postal.status === "invalid") {
    return {
      ...createFailedResult(
        code,

        "invalid",

        false,

        postal.error ?? {
          code: "PINCODE_NOT_FOUND",

          message: postal.message,
        },
      ),

      postalStatus: postal.status,

      postalVerified: false,

      postalLookup: postal,

      postOffices: [],
    };
  }

  // STEP 03
  // Handle API errors.

  if (
    postal.status !== "valid" ||
    !postal.isValid ||
    !postal.location
  ) {
    return {
      ...createFailedResult(
        code,

        "not-checked",

        false,

        postal.error ?? {
          code: "PINCODE_API_ERROR",

          message: postal.message,
        },
      ),

      postalStatus: postal.status,

      postalVerified: false,

      postalLookup: postal,

      postOffices: [],
    };
  }

  // STEP 04
  // Resolve individual, state or country rule.

  const rule = resolveDeliveryRule(
    code,

    postal.location,
  );

  // STEP 05
  // Build final delivery verification result.

  const verification =
    createVerificationResult(
      code,

      rule,

      postal.location,
    );

  return {
    ...verification,

    isValid: true,

    postalStatus: "valid",

    postalVerified: true,

    postalLookup: postal,

    postOffices: postal.postOffices,

    ...(postal.source
      ? { source: postal.source }
      : {}),
  };
}

// ==========================================
// CHECK PINCODE SERVICEABILITY
// ==========================================

export function isPincodeServiceable(
  pincode: string,
): boolean {
  return verifyPincode(pincode).isServiceable;
}

// ==========================================
// CHECK DELIVERY METHOD
// ==========================================

export function isDeliveryMethodAvailable(
  pincode: string,

  method: DeliveryMethod,
): boolean {
  const result = verifyPincode(pincode);

  if (!result.isServiceable) {
    return false;
  }

  if (method === "standard") {
    return result.standardDeliveryAvailable;
  }

  if (method === "express") {
    return result.expressDeliveryAvailable;
  }

  return false;
}

// ==========================================
// GET DELIVERY METHODS
// ==========================================

export function getPincodeDeliveryMethods(
  pincode: string,
): DeliveryMethod[] {
  const result = verifyPincode(pincode);

  if (!result.isServiceable) {
    return [];
  }

  const methods: DeliveryMethod[] = [];

  if (result.standardDeliveryAvailable) {
    methods.push("standard");
  }

  if (result.expressDeliveryAvailable) {
    methods.push("express");
  }

  return methods;
}

// ==========================================
// CHECK CASH ON DELIVERY
// ==========================================

export function isCodAvailableForPincode(
  pincode: string,
): boolean {
  const result = verifyPincode(pincode);

  return (
    result.isServiceable &&
    result.cashOnDeliveryAvailable
  );
}

// ==========================================
// CHECK FREE DELIVERY
// ==========================================

export function isFreeDeliveryAvailableForPincode(
  pincode: string,
): boolean {
  const result = verifyPincode(pincode);

  return (
    result.isServiceable &&
    (result.rule?.freeDeliveryAvailable ?? false)
  );
}

// ==========================================
// GET DELIVERY CHARGE
// ==========================================

export function getPincodeDeliveryCharge(
  pincode: string,

  method: DeliveryMethod = "standard",
): number | null {
  const result = verifyPincode(pincode);

  if (
    !result.isServiceable ||
    !result.rule ||
    !isDeliveryMethodAvailable(
      pincode,
      method,
    )
  ) {
    return null;
  }

  if (method === "express") {
    return result.rule.expressDeliveryCharge ?? null;
  }

  return result.rule.deliveryCharge ?? null;
}

// ==========================================
// GET COD CHARGE
// ==========================================

export function getPincodeCodCharge(
  pincode: string,
): number | null {
  const result = verifyPincode(pincode);

  if (
    !result.isServiceable ||
    !result.cashOnDeliveryAvailable
  ) {
    return null;
  }

  return result.rule?.codCharge ?? null;
}

// ==========================================
// GET FREE DELIVERY MINIMUM
// ==========================================

export function getPincodeFreeDeliveryMinimum(
  pincode: string,
): number | null {
  const result = verifyPincode(pincode);

  if (
    !result.isServiceable ||
    !result.rule?.freeDeliveryAvailable
  ) {
    return null;
  }

  return result.rule.freeDeliveryMinAmount ?? null;
}

// ==========================================
// GET AVAILABLE STATES
// ==========================================

export function getAvailableStates(): string[] {
  if (!deliveryCoverageSettings.isEnabled) {
    return [];
  }

  const states = new Set<string>();

  if (
    deliveryCoverageSettings.enablePincodeRules
  ) {
    for (
      const item of getServiceablePincodes()
    ) {
      states.add(item.state);
    }
  }

  if (
    deliveryCoverageSettings.enableStateRules
  ) {
    for (
      const rule of getActiveStateDeliveryRules()
    ) {
      if (
        rule.isServiceable &&
        (
          rule.standardDeliveryAvailable ||
          rule.expressDeliveryAvailable
        )
      ) {
        states.add(rule.state);
      }
    }
  }

  return [...states].sort();
}

// ==========================================
// GET AVAILABLE CITIES
// ==========================================

export function getAvailableCities(
  state?: string,
): string[] {
  const cities = new Set<string>();

  const stateQuery = normalizeText(state);

  if (!deliveryCoverageSettings.isEnabled) {
    return [];
  }

  // Individually configured cities.

  if (
    deliveryCoverageSettings.enablePincodeRules
  ) {
    for (
      const item of getServiceablePincodes()
    ) {
      if (
        !stateQuery ||
        normalizeText(item.state) === stateQuery
      ) {
        cities.add(item.city);
      }
    }
  }

  // Dynamically verified cities.

  for (const code of postalCache.keys()) {
    const result = verifyPincode(code);

    if (
      result.isServiceable &&
      result.location &&
      (
        !stateQuery ||
        normalizeText(result.location.state) ===
          stateQuery
      )
    ) {
      cities.add(result.location.city);
    }
  }

  return [...cities].sort();
}

// ==========================================
// GET DELIVERY COVERAGE SUMMARY
// ==========================================

export function getDeliveryCoverageSummary() {
  return {
    settings: {
      ...deliveryCoverageSettings,
    },

    totalPincodeRules:
      pincodes.length,

    activePincodeRules:
      getActivePincodes().length,

    serviceablePincodeRules:
      getServiceablePincodes().length,

    totalStateRules:
      stateDeliveryRules.length,

    activeStateRules:
      getActiveStateDeliveryRules().length,

    totalCountryRules:
      countryDeliveryRules.length,

    activeCountryRules:
      getActiveCountryDeliveryRules().length,

    availableStates:
      getAvailableStates(),

    cachedPostalCodes:
      postalCache.size,
  };
}

// ==========================================
// PINCODE SERVICE
// ==========================================

export const pincodeService = {
  normalizePincode,

  isValidPincode,

  getAllPincodes,

  getActivePincodes,

  getServiceablePincodes,

  getPincodeByCode,

  getPincodeById,

  getPincodesByState,

  getPincodesByCity,

  searchPincodes,

  lookupPincode,

  getCachedPostalLookup,

  clearPostalCache,

  getAllStateDeliveryRules,

  getActiveStateDeliveryRules,

  getAllCountryDeliveryRules,

  getActiveCountryDeliveryRules,

  resolveStateDeliveryRule,

  resolveCountryDeliveryRule,

  resolveDeliveryRule,

  verifyPincode,

  checkPincode,

  isPincodeServiceable,

  isDeliveryMethodAvailable,

  getPincodeDeliveryMethods,

  isCodAvailableForPincode,

  isFreeDeliveryAvailableForPincode,

  getPincodeDeliveryCharge,

  getPincodeCodCharge,

  getPincodeFreeDeliveryMinimum,

  getAvailableStates,

  getAvailableCities,

  getDeliveryCoverageSummary,
};

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default pincodeService;