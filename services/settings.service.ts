import { websiteSettings } from "@/data/settings";

import { STORAGE_KEYS } from "@/config/storageKeys";

import { apiConfig } from "@/config/api";

import { createCrudService } from "@/services/crud.service";

import type {
  WebsiteSettings,
  WebsiteSettingsUpdate,
  ShippingSettings,
  ShippingSettingsUpdate,
  ShippingChargeType,
  DeliveryMethod,
} from "@/types/settings";

// ==========================================
// DELIVERY METHOD CONFIGURATION
// ==========================================

export interface DeliveryMethodConfiguration {
  id: DeliveryMethod;

  name: string;

  isEnabled: boolean;

  chargeType: ShippingChargeType;

  charge: number;

  estimatedDeliveryMin: number;

  estimatedDeliveryMax: number;

  freeShippingEnabled: boolean;

  freeShippingAbove: number;

  codEnabled: boolean;
}

// ==========================================
// CRUD CONNECTION
// ==========================================

const crud = createCrudService<WebsiteSettings>({
  storageKey: STORAGE_KEYS.SETTINGS,

  endpoint: apiConfig.endpoints.settings,

  initialData: [websiteSettings],
});

const SETTINGS_ID = "settings-main";

// ==========================================
// UTILITY FUNCTIONS
// ==========================================

function roundAmount(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

function validateAmount(
  amount: number,
  label: string,
): void {
  if (!Number.isFinite(amount) || amount < 0) {
    throw new Error(
      `${label} must be a non-negative number.`,
    );
  }
}

function validateDeliveryRange(
  minimum: number,
  maximum: number,
  label: string,
): void {
  if (
    !Number.isInteger(minimum) ||
    !Number.isInteger(maximum) ||
    minimum < 0 ||
    maximum < minimum
  ) {
    throw new Error(`Invalid ${label} delivery range.`);
  }
}

// ==========================================
// NORMALIZE SHIPPING SETTINGS
// ==========================================

function normalizeShippingSettings(
  shipping: ShippingSettings,
): ShippingSettings {
  return {
    ...websiteSettings.shipping,

    ...shipping,
  };
}

// ==========================================
// INITIALIZATION
// ==========================================

export function initializeSettings(): void {
  crud.initialize();
}

// ==========================================
// GET SETTINGS
// ==========================================

export async function getSettings(): Promise<WebsiteSettings> {
  const settings = await crud.getById(SETTINGS_ID);

  if (!settings) {
    throw new Error("Website settings not found.");
  }

  // Merge new shipping configuration with
  // existing saved settings.

  return {
    ...settings,

    shipping: normalizeShippingSettings(
      settings.shipping,
    ),
  };
}

// ==========================================
// GENERAL SETTINGS
// ==========================================

export async function getGeneralSettings() {
  return (await getSettings()).general;
}

// ==========================================
// CONTACT SETTINGS
// ==========================================

export async function getContactSettings() {
  return (await getSettings()).contact;
}

// ==========================================
// SOCIAL SETTINGS
// ==========================================

export async function getSocialSettings() {
  return (await getSettings()).social;
}

// ==========================================
// SHIPPING SETTINGS
// ==========================================

export async function getShippingSettings(): Promise<ShippingSettings> {
  return (await getSettings()).shipping;
}

// ==========================================
// DELIVERY SETTINGS
// ==========================================

export async function getDeliverySettings(): Promise<ShippingSettings> {
  return getShippingSettings();
}

// ==========================================
// FEATURE SETTINGS
// ==========================================

export async function getFeatureSettings() {
  return (await getSettings()).features;
}

// ==========================================
// APPEARANCE SETTINGS
// ==========================================

export async function getAppearanceSettings() {
  return (await getSettings()).appearance;
}

// ==========================================
// SEO SETTINGS
// ==========================================

export async function getSEOSettings() {
  return (await getSettings()).seo;
}

// ==========================================
// FOOTER SETTINGS
// ==========================================

export async function getFooterSettings() {
  return (await getSettings()).footer;
}

// ==========================================
// ANNOUNCEMENT SETTINGS
// ==========================================

export async function getAnnouncementSettings() {
  return (await getSettings()).announcementBar;
}

// ==========================================
// MAINTENANCE SETTINGS
// ==========================================

export async function getMaintenanceSettings() {
  return (await getSettings()).maintenance;
}

// ==========================================
// TRUST BENEFITS
// ==========================================

export async function getTrustBenefits() {
  const settings = await getSettings();

  return settings.trustBenefits
    .filter((item) => item.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

// ==========================================
// BUILD DELIVERY METHOD CONFIGURATION
// ==========================================

function buildDeliveryMethodConfiguration(
  shipping: ShippingSettings,

  method: DeliveryMethod,
): DeliveryMethodConfiguration {
  const deliveryEnabled = shipping.isEnabled ?? true;

  if (method === "express") {
    return {
      id: "express",

      name: "Express Delivery",

      isEnabled:
        deliveryEnabled &&
        (shipping.expressEnabled ?? false),

      chargeType:
        shipping.expressChargeType ?? "fixed",

      charge: shipping.expressCharge ?? 0,

      estimatedDeliveryMin:
        shipping.expressEstimatedDeliveryMin ?? 1,

      estimatedDeliveryMax:
        shipping.expressEstimatedDeliveryMax ?? 3,

      freeShippingEnabled:
        shipping.expressFreeShippingEnabled ?? false,

      freeShippingAbove:
        shipping.expressFreeShippingAbove ?? 0,

      codEnabled:
        deliveryEnabled &&
        shipping.codEnabled &&
        (shipping.expressCodEnabled ?? false),
    };
  }

  return {
    id: "standard",

    name: "Standard Delivery",

    isEnabled: deliveryEnabled,

    chargeType: shipping.chargeType ?? "fixed",

    charge: shipping.defaultCharge,

    estimatedDeliveryMin:
      shipping.estimatedDeliveryMin,

    estimatedDeliveryMax:
      shipping.estimatedDeliveryMax,

    freeShippingEnabled:
      shipping.freeShippingEnabled,

    freeShippingAbove:
      shipping.freeShippingAbove,

    codEnabled:
      deliveryEnabled && shipping.codEnabled,
  };
}

// ==========================================
// GET DELIVERY METHOD SETTINGS
// ==========================================

export async function getDeliveryMethodSettings(
  method?: DeliveryMethod,
): Promise<DeliveryMethodConfiguration> {
  const shipping = await getShippingSettings();

  const selectedMethod =
    method ?? shipping.defaultMethod ?? "standard";

  return buildDeliveryMethodConfiguration(
    shipping,
    selectedMethod,
  );
}

// ==========================================
// GET AVAILABLE DELIVERY METHODS
// ==========================================

export async function getAvailableDeliveryMethods(): Promise<
  DeliveryMethodConfiguration[]
> {
  const shipping = await getShippingSettings();

  if (shipping.isEnabled === false) {
    return [];
  }

  const methods: DeliveryMethod[] = [
    "standard",
    "express",
  ];

  return methods
    .map((method) =>
      buildDeliveryMethodConfiguration(
        shipping,
        method,
      ),
    )
    .filter((method) => method.isEnabled);
}

// ==========================================
// GET DEFAULT DELIVERY METHOD
// ==========================================

export async function getDefaultDeliveryMethod(): Promise<
  DeliveryMethod | null
> {
  const shipping = await getShippingSettings();

  const defaultMethod =
    shipping.defaultMethod ?? "standard";

  const methods = (
    ["standard", "express"] as const
  )
    .map((method) =>
      buildDeliveryMethodConfiguration(
        shipping,
        method,
      ),
    )
    .filter((method) => method.isEnabled);

  return (
    methods.find(
      (method) => method.id === defaultMethod,
    )?.id ??
    methods[0]?.id ??
    null
  );
}

// ==========================================
// CHECK DELIVERY ENABLED
// ==========================================

export async function isDeliveryEnabled(): Promise<boolean> {
  const shipping = await getShippingSettings();

  return shipping.isEnabled ?? true;
}

// ==========================================
// CHECK DELIVERY METHOD ENABLED
// ==========================================

export async function isDeliveryMethodEnabled(
  method: DeliveryMethod,
): Promise<boolean> {
  const configuration =
    await getDeliveryMethodSettings(method);

  return configuration.isEnabled;
}

// ==========================================
// SHIPPING VALIDATION
// ==========================================

function validateShippingSettings(
  shipping: ShippingSettings,
): void {
  // ========================================
  // STANDARD DELIVERY VALIDATION
  // ========================================

  validateAmount(
    shipping.freeShippingAbove,
    "Free shipping minimum amount",
  );

  validateAmount(
    shipping.defaultCharge,
    "Standard delivery charge",
  );

  validateAmount(
    shipping.codCharge,
    "Cash on delivery charge",
  );

  validateAmount(
    shipping.minimumOrderAmount ?? 0,
    "Minimum order amount",
  );

  validateDeliveryRange(
    shipping.estimatedDeliveryMin,

    shipping.estimatedDeliveryMax,

    "standard",
  );

  // ========================================
  // DELIVERY METHOD VALIDATION
  // ========================================

  if (
    shipping.defaultMethod !== undefined &&
    shipping.defaultMethod !== "standard" &&
    shipping.defaultMethod !== "express"
  ) {
    throw new Error("Invalid default delivery method.");
  }

  if (
    shipping.isEnabled !== false &&
    shipping.defaultMethod === "express" &&
    !shipping.expressEnabled
  ) {
    throw new Error(
      "Express delivery must be enabled before setting it as default.",
    );
  }

  // ========================================
  // STANDARD CHARGE TYPE VALIDATION
  // ========================================

  if (
    shipping.chargeType !== undefined &&
    shipping.chargeType !== "fixed" &&
    shipping.chargeType !== "percentage"
  ) {
    throw new Error(
      "Invalid standard delivery charge type.",
    );
  }

  if (
    shipping.chargeType === "percentage" &&
    shipping.defaultCharge > 100
  ) {
    throw new Error(
      "Standard delivery percentage cannot exceed 100.",
    );
  }

  // ========================================
  // EXPRESS DELIVERY VALIDATION
  // ========================================

  validateAmount(
    shipping.expressCharge ?? 0,

    "Express delivery charge",
  );

  validateAmount(
    shipping.expressFreeShippingAbove ?? 0,

    "Express free shipping minimum amount",
  );

  validateDeliveryRange(
    shipping.expressEstimatedDeliveryMin ?? 1,

    shipping.expressEstimatedDeliveryMax ?? 3,

    "express",
  );

  if (
    shipping.expressChargeType !== undefined &&
    shipping.expressChargeType !== "fixed" &&
    shipping.expressChargeType !== "percentage"
  ) {
    throw new Error(
      "Invalid express delivery charge type.",
    );
  }

  if (
    shipping.expressChargeType === "percentage" &&
    (shipping.expressCharge ?? 0) > 100
  ) {
    throw new Error(
      "Express delivery percentage cannot exceed 100.",
    );
  }

  // ========================================
  // CASH ON DELIVERY VALIDATION
  // ========================================

  const codMinimum = shipping.codMinOrderAmount ?? 0;

  validateAmount(
    codMinimum,

    "COD minimum order amount",
  );

  const codMaximum = shipping.codMaxOrderAmount;

  if (
    codMaximum !== undefined &&
    codMaximum !== null
  ) {
    validateAmount(
      codMaximum,

      "COD maximum order amount",
    );

    if (codMaximum < codMinimum) {
      throw new Error(
        "COD maximum amount cannot be less than minimum amount.",
      );
    }
  }
}

// ==========================================
// WEBSITE SETTINGS VALIDATION
// ==========================================

function validateSettings(
  settings: WebsiteSettings,
): void {
  // ========================================
  // GENERAL VALIDATION
  // ========================================

  if (!settings.general.name.trim()) {
    throw new Error("Website name is required.");
  }

  if (!settings.general.currencySymbol.trim()) {
    throw new Error("Currency symbol is required.");
  }

  try {
    new Intl.NumberFormat(
      settings.general.locale,

      {
        style: "currency",

        currency: settings.general.currency,
      },
    );

    new Intl.DateTimeFormat(
      settings.general.locale,

      {
        timeZone: settings.general.timezone,
      },
    );
  } catch {
    throw new Error(
      "Invalid currency, locale or timezone.",
    );
  }

  // ========================================
  // SHIPPING VALIDATION
  // ========================================

  validateShippingSettings(settings.shipping);

  // ========================================
  // EMAIL VALIDATION
  // ========================================

  if (
    settings.contact.email &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
      settings.contact.email,
    )
  ) {
    throw new Error("Invalid contact email.");
  }

  // ========================================
  // WHATSAPP VALIDATION
  // ========================================

  if (
    settings.contact.whatsapp &&
    !/^\+?[1-9]\d{7,14}$/.test(
      settings.contact.whatsapp,
    )
  ) {
    throw new Error(
      "Use WhatsApp number with country code.",
    );
  }

  if (
    settings.features.whatsappButton &&
    !settings.contact.whatsapp
  ) {
    throw new Error(
      "WhatsApp number is required to enable the button.",
    );
  }

  // ========================================
  // COLORS VALIDATION
  // ========================================

  const colors = [
    settings.appearance.primaryColor,

    settings.appearance.secondaryColor,

    settings.appearance.accentColor,

    settings.appearance.backgroundColor,

    settings.appearance.textColor,

    settings.announcementBar.backgroundColor,

    settings.announcementBar.textColor,
  ];

  for (const color of colors) {
    if (!/^#[0-9a-fA-F]{6}$/.test(color)) {
      throw new Error(
        "Colors must use six-digit HEX format.",
      );
    }
  }

  // ========================================
  // ANNOUNCEMENT VALIDATION
  // ========================================

  if (
    !Number.isFinite(
      settings.announcementBar.autoplayDelay,
    ) ||
    settings.announcementBar.autoplayDelay < 1000
  ) {
    throw new Error(
      "Announcement delay must be at least 1000ms.",
    );
  }

  // ========================================
  // URL VALIDATION
  // ========================================

  const urls = [
    ...Object.values(settings.social),

    settings.seo.siteUrl,
  ];

  for (const value of urls) {
    if (!value) {
      continue;
    }

    try {
      const url = new URL(value);

      if (url.protocol !== "https:") {
        throw new Error();
      }
    } catch {
      throw new Error(
        "Website and social URLs must use HTTPS.",
      );
    }
  }

  // ========================================
  // TRUST BENEFITS VALIDATION
  // ========================================

  const benefitIds = new Set<string>();

  for (const benefit of settings.trustBenefits) {
    if (
      !benefit.id ||
      benefitIds.has(benefit.id) ||
      !benefit.title.trim() ||
      !Number.isInteger(benefit.sortOrder) ||
      benefit.sortOrder < 0
    ) {
      throw new Error("Invalid trust benefit.");
    }

    benefitIds.add(benefit.id);
  }
}

// ==========================================
// UPDATE WEBSITE SETTINGS
// ==========================================

export async function updateSettings(
  changes: WebsiteSettingsUpdate,
): Promise<WebsiteSettings> {
  const existing = await getSettings();

  const updated: WebsiteSettings = {
    ...existing,

    general: {
      ...existing.general,

      ...changes.general,
    },

    contact: {
      ...existing.contact,

      ...changes.contact,
    },

    social: {
      ...existing.social,

      ...changes.social,
    },

    shipping: {
      ...existing.shipping,

      ...changes.shipping,
    },

    features: {
      ...existing.features,

      ...changes.features,
    },

    appearance: {
      ...existing.appearance,

      ...changes.appearance,
    },

    announcementBar: {
      ...existing.announcementBar,

      ...changes.announcementBar,
    },

    seo: {
      ...existing.seo,

      ...changes.seo,
    },

    footer: {
      ...existing.footer,

      ...changes.footer,
    },

    maintenance: {
      ...existing.maintenance,

      ...changes.maintenance,
    },

    trustBenefits:
      changes.trustBenefits ??
      existing.trustBenefits,

    updatedAt: new Date().toISOString(),
  };

  validateSettings(updated);

  const { id, ...payload } = updated;

  return crud.update(id, payload);
}

// ==========================================
// UPDATE GENERAL SETTINGS
// ==========================================

export function updateGeneralSettings(
  changes: Partial<WebsiteSettings["general"]>,
) {
  return updateSettings({
    general: changes,
  });
}

// ==========================================
// UPDATE CONTACT SETTINGS
// ==========================================

export function updateContactSettings(
  changes: Partial<WebsiteSettings["contact"]>,
) {
  return updateSettings({
    contact: changes,
  });
}

// ==========================================
// UPDATE SOCIAL SETTINGS
// ==========================================

export function updateSocialSettings(
  changes: Partial<WebsiteSettings["social"]>,
) {
  return updateSettings({
    social: changes,
  });
}

// ==========================================
// UPDATE SHIPPING SETTINGS
// ==========================================

export function updateShippingSettings(
  changes: ShippingSettingsUpdate,
) {
  return updateSettings({
    shipping: changes,
  });
}

// ==========================================
// UPDATE DELIVERY SETTINGS
// ==========================================

export function updateDeliverySettings(
  changes: ShippingSettingsUpdate,
) {
  return updateShippingSettings(changes);
}

// ==========================================
// UPDATE APPEARANCE SETTINGS
// ==========================================

export function updateAppearanceSettings(
  changes: Partial<WebsiteSettings["appearance"]>,
) {
  return updateSettings({
    appearance: changes,
  });
}

// ==========================================
// UPDATE SEO SETTINGS
// ==========================================

export function updateSEOSettings(
  changes: Partial<WebsiteSettings["seo"]>,
) {
  return updateSettings({
    seo: changes,
  });
}

// ==========================================
// UPDATE FOOTER SETTINGS
// ==========================================

export function updateFooterSettings(
  changes: Partial<WebsiteSettings["footer"]>,
) {
  return updateSettings({
    footer: changes,
  });
}

// ==========================================
// UPDATE ANNOUNCEMENT SETTINGS
// ==========================================

export function updateAnnouncementSettings(
  changes: Partial<
    WebsiteSettings["announcementBar"]
  >,
) {
  return updateSettings({
    announcementBar: changes,
  });
}

// ==========================================
// FEATURE TOGGLE
// ==========================================

export async function isFeatureEnabled(
  feature: keyof WebsiteSettings["features"],
): Promise<boolean> {
  const settings = await getSettings();

  return settings.features[feature];
}

// ==========================================
// SET FEATURE STATUS
// ==========================================

export function setFeatureStatus(
  feature: keyof WebsiteSettings["features"],

  enabled: boolean,
) {
  return updateSettings({
    features: {
      [feature]: enabled,
    },
  });
}

// ==========================================
// CHECK FREE DELIVERY ELIGIBILITY
// ==========================================

function qualifiesForFreeDelivery(
  subtotal: number,

  configuration: DeliveryMethodConfiguration,
): boolean {
  return (
    configuration.isEnabled &&
    configuration.freeShippingEnabled &&
    subtotal > 0 &&
    subtotal >= configuration.freeShippingAbove
  );
}

// ==========================================
// FREE DELIVERY MINIMUM AMOUNT
// ==========================================

export async function getFreeDeliveryMinimumAmount(
  method?: DeliveryMethod,
): Promise<number | null> {
  const configuration =
    await getDeliveryMethodSettings(method);

  if (
    !configuration.isEnabled ||
    !configuration.freeShippingEnabled
  ) {
    return null;
  }

  return configuration.freeShippingAbove;
}

// ==========================================
// CHECK FREE DELIVERY
// ==========================================

export async function isFreeDeliveryEligible(
  subtotal: number,

  method?: DeliveryMethod,
): Promise<boolean> {
  validateAmount(subtotal, "Cart subtotal");

  const configuration =
    await getDeliveryMethodSettings(method);

  return qualifiesForFreeDelivery(
    subtotal,
    configuration,
  );
}

// ==========================================
// FREE DELIVERY REMAINING AMOUNT
// ==========================================

export async function getRemainingFreeDeliveryAmount(
  subtotal: number,

  method?: DeliveryMethod,
): Promise<number | null> {
  validateAmount(subtotal, "Cart subtotal");

  const minimumAmount =
    await getFreeDeliveryMinimumAmount(method);

  if (minimumAmount === null) {
    return null;
  }

  return roundAmount(
    Math.max(0, minimumAmount - subtotal),
  );
}

// ==========================================
// FREE DELIVERY PROGRESS
// ==========================================

export async function getFreeDeliveryProgress(
  subtotal: number,

  method?: DeliveryMethod,
): Promise<number | null> {
  validateAmount(subtotal, "Cart subtotal");

  const minimumAmount =
    await getFreeDeliveryMinimumAmount(method);

  if (minimumAmount === null) {
    return null;
  }

  if (minimumAmount === 0) {
    return subtotal > 0 ? 100 : 0;
  }

  return Math.min(
    100,

    roundAmount(
      (subtotal / minimumAmount) * 100,
    ),
  );
}

// ==========================================
// CALCULATE DELIVERY CHARGE
// ==========================================

export async function calculateDeliveryCharge(
  subtotal: number,

  method?: DeliveryMethod,
): Promise<number> {
  validateAmount(subtotal, "Cart subtotal");

  // Empty cart does not require delivery.

  if (subtotal === 0) {
    return 0;
  }

  const shipping = await getShippingSettings();

  validateShippingSettings(shipping);

  const selectedMethod =
    method ?? shipping.defaultMethod ?? "standard";

  const configuration =
    buildDeliveryMethodConfiguration(
      shipping,

      selectedMethod,
    );

  // Delivery method availability.

  if (!configuration.isEnabled) {
    throw new Error(
      `${configuration.name} is currently unavailable.`,
    );
  }

  // Free delivery.

  if (
    qualifiesForFreeDelivery(
      subtotal,

      configuration,
    )
  ) {
    return 0;
  }

  // Percentage-based delivery charge.

  if (
    configuration.chargeType === "percentage"
  ) {
    return roundAmount(
      (subtotal * configuration.charge) / 100,
    );
  }

  // Fixed delivery charge.

  return roundAmount(configuration.charge);
}

// ==========================================
// DELIVERY ESTIMATION
// ==========================================

export async function getEstimatedDeliveryDays(
  method?: DeliveryMethod,
): Promise<{
  minimum: number;

  maximum: number;

  label: string;
} | null> {
  const configuration =
    await getDeliveryMethodSettings(method);

  if (!configuration.isEnabled) {
    return null;
  }

  const minimum =
    configuration.estimatedDeliveryMin;

  const maximum =
    configuration.estimatedDeliveryMax;

  let label: string;

  if (minimum === maximum) {
    label =
      minimum === 1
        ? "1 day"
        : `${minimum} days`;
  } else {
    label = `${minimum}-${maximum} days`;
  }

  return {
    minimum,

    maximum,

    label,
  };
}

// ==========================================
// MINIMUM ORDER AMOUNT
// ==========================================

export async function getMinimumOrderAmount(): Promise<number> {
  const shipping = await getShippingSettings();

  return shipping.minimumOrderAmount ?? 0;
}

// ==========================================
// CHECK MINIMUM ORDER AMOUNT
// ==========================================

export async function isMinimumOrderAmountMet(
  subtotal: number,
): Promise<boolean> {
  validateAmount(subtotal, "Cart subtotal");

  const minimumAmount =
    await getMinimumOrderAmount();

  return subtotal > 0 && subtotal >= minimumAmount;
}

// ==========================================
// CHECK PINCODE REQUIREMENT
// ==========================================

export async function isPincodeRequired(): Promise<boolean> {
  const shipping = await getShippingSettings();

  return shipping.requirePincode ?? true;
}

// ==========================================
// CASH ON DELIVERY ENABLED
// CONFIGURATION ONLY
// ==========================================

export async function isCashOnDeliveryEnabled(
  method?: DeliveryMethod,
): Promise<boolean> {
  const configuration =
    await getDeliveryMethodSettings(method);

  return (
    configuration.isEnabled &&
    configuration.codEnabled
  );
}

// ==========================================
// CASH ON DELIVERY ELIGIBILITY
// ==========================================

export async function isCashOnDeliveryEligible(
  orderAmount: number,

  method?: DeliveryMethod,

  pincodeVerified = false,
): Promise<boolean> {
  validateAmount(orderAmount, "Order amount");

  if (orderAmount === 0) {
    return false;
  }

  const shipping = await getShippingSettings();

  validateShippingSettings(shipping);

  const selectedMethod =
    method ?? shipping.defaultMethod ?? "standard";

  const configuration =
    buildDeliveryMethodConfiguration(
      shipping,

      selectedMethod,
    );

  if (
    !configuration.isEnabled ||
    !configuration.codEnabled
  ) {
    return false;
  }

  const minimum =
    shipping.codMinOrderAmount ?? 0;

  const maximum =
    shipping.codMaxOrderAmount ?? null;

  if (orderAmount < minimum) {
    return false;
  }

  if (
    maximum !== null &&
    orderAmount > maximum
  ) {
    return false;
  }

  if (
    (shipping.codRequirePincodeVerification ??
      true) &&
    !pincodeVerified
  ) {
    return false;
  }

  return true;
}

// ==========================================
// GET CASH ON DELIVERY CHARGE
// ==========================================

export async function getCashOnDeliveryCharge(): Promise<number> {
  const shipping = await getShippingSettings();

  if (
    shipping.isEnabled === false ||
    !shipping.codEnabled
  ) {
    return 0;
  }

  validateAmount(
    shipping.codCharge,

    "Cash on delivery charge",
  );

  return roundAmount(shipping.codCharge);
}

// ==========================================
// SET DEFAULT DELIVERY METHOD
// ==========================================

export async function setDefaultDeliveryMethod(
  method: DeliveryMethod,
): Promise<WebsiteSettings> {
  const enabled =
    await isDeliveryMethodEnabled(method);

  if (!enabled) {
    throw new Error(
      "Selected delivery method is currently unavailable.",
    );
  }

  return updateShippingSettings({
    defaultMethod: method,
  });
}

// ==========================================
// SET FREE DELIVERY STATUS
// ==========================================

export function setFreeDeliveryStatus(
  enabled: boolean,

  minimumAmount?: number,
): Promise<WebsiteSettings> {
  const changes: ShippingSettingsUpdate = {
    freeShippingEnabled: enabled,
  };

  if (minimumAmount !== undefined) {
    changes.freeShippingAbove = minimumAmount;
  }

  return updateShippingSettings(changes);
}

// ==========================================
// SET EXPRESS DELIVERY STATUS
// ==========================================

export async function setExpressDeliveryStatus(
  enabled: boolean,
): Promise<WebsiteSettings> {
  const shipping = await getShippingSettings();

  const changes: ShippingSettingsUpdate = {
    expressEnabled: enabled,
  };

  if (
    !enabled &&
    shipping.defaultMethod === "express"
  ) {
    changes.defaultMethod = "standard";
  }

  return updateShippingSettings(changes);
}

// ==========================================
// SET CASH ON DELIVERY STATUS
// ==========================================

export function setCashOnDeliveryStatus(
  enabled: boolean,
): Promise<WebsiteSettings> {
  return updateShippingSettings({
    codEnabled: enabled,
  });
}

// ==========================================
// FORMAT CURRENCY
// ==========================================

export async function formatCurrency(
  amount: number,
): Promise<string> {
  if (!Number.isFinite(amount)) {
    throw new Error("Invalid currency amount.");
  }

  const general = await getGeneralSettings();

  return new Intl.NumberFormat(
    general.locale,

    {
      style: "currency",

      currency: general.currency,

      minimumFractionDigits: 0,

      maximumFractionDigits: 2,
    },
  ).format(amount);
}

// ==========================================
// WHATSAPP URL
// ==========================================

export async function getWhatsAppUrl(
  message?: string,
): Promise<string | null> {
  const settings = await getSettings();

  if (
    !settings.features.whatsappButton ||
    !settings.contact.whatsapp
  ) {
    return null;
  }

  const phone =
    settings.contact.whatsapp.replace(
      /\D/g,
      "",
    );

  const text =
    message ??
    settings.contact.whatsappMessage;

  return `https://wa.me/${phone}?text=${encodeURIComponent(
    text,
  )}`;
}

// ==========================================
// MAINTENANCE MODE
// ==========================================

export function setMaintenanceMode(
  enabled: boolean,
) {
  return updateSettings({
    maintenance: {
      enabled,
    },
  });
}

// ==========================================
// RESET SETTINGS
// ==========================================

export async function resetSettings(): Promise<WebsiteSettings> {
  const { id, ...defaults } =
    structuredClone(websiteSettings);

  return crud.update(id, {
    ...defaults,

    updatedAt: new Date().toISOString(),
  });
}

// ==========================================
// SUBSCRIPTION
// ==========================================

export function subscribeSettings(
  callback: () => void,
): () => void {
  return crud.subscribe(callback);
}

// ==========================================
// SETTINGS SERVICE EXPORT
// ==========================================

export const settingsService = {
  // Initialization

  initializeSettings,

  // Global settings

  getSettings,

  getGeneralSettings,

  getContactSettings,

  getSocialSettings,

  getShippingSettings,

  getDeliverySettings,

  getFeatureSettings,

  getAppearanceSettings,

  getSEOSettings,

  getFooterSettings,

  getAnnouncementSettings,

  getMaintenanceSettings,

  getTrustBenefits,

  // Update settings

  updateSettings,

  updateGeneralSettings,

  updateContactSettings,

  updateSocialSettings,

  updateShippingSettings,

  updateDeliverySettings,

  updateAppearanceSettings,

  updateSEOSettings,

  updateFooterSettings,

  updateAnnouncementSettings,

  // Features

  isFeatureEnabled,

  setFeatureStatus,

  // Delivery methods

  getDeliveryMethodSettings,

  getAvailableDeliveryMethods,

  getDefaultDeliveryMethod,

  isDeliveryEnabled,

  isDeliveryMethodEnabled,

  setDefaultDeliveryMethod,

  setExpressDeliveryStatus,

  // Delivery calculations

  calculateDeliveryCharge,

  getEstimatedDeliveryDays,

  getMinimumOrderAmount,

  isMinimumOrderAmountMet,

  isPincodeRequired,

  // Free delivery

  getFreeDeliveryMinimumAmount,

  isFreeDeliveryEligible,

  getRemainingFreeDeliveryAmount,

  getFreeDeliveryProgress,

  setFreeDeliveryStatus,

  // Cash on delivery

  isCashOnDeliveryEnabled,

  isCashOnDeliveryEligible,

  getCashOnDeliveryCharge,

  setCashOnDeliveryStatus,

  // Utilities

  formatCurrency,

  getWhatsAppUrl,

  // Maintenance

  setMaintenanceMode,

  resetSettings,

  // Subscription

  subscribeSettings,
};

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default settingsService;