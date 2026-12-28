"use client";

import { Check, Package } from "lucide-react";

import type {
  Product,
  ProductVariant,
  ProductAttributeValue,
} from "@/types/product";

// ==========================================
// RUBY WATCH
// STEP 09.10 - DYNAMIC PRODUCT VARIANTS
// ==========================================

export interface ProductVariantsProps {
  product: Product;

  selectedVariant: ProductVariant | null;

  onChange: (variant: ProductVariant) => void;

  showPrice?: boolean;

  showStock?: boolean;

  disabled?: boolean;

  className?: string;
}

// ==========================================
// COLOR CONFIGURATION
// ==========================================

const colorMap: Record<string, string> = {
  black: "#171717",
  white: "#FFFFFF",
  gold: "#D4A64E",
  silver: "#C0C0C0",
  brown: "#795548",
  blue: "#2563EB",
  red: "#DC2626",
  ruby: "#800020",
  green: "#15803D",
  pink: "#EC4899",
  purple: "#9333EA",
  beige: "#D6C5A8",
  grey: "#808080",
  gray: "#808080",
  navy: "#172554",
  "rose gold": "#B76E79",
};

// ==========================================
// ATTRIBUTE HELPERS
// ==========================================

export function formatVariantLabel(value: string): string {
  return value
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function normalizeVariantValue(
  value: ProductAttributeValue | undefined,
): string {
  if (value === undefined) return "";

  if (Array.isArray(value)) {
    return value.join(", ");
  }

  return String(value);
}

export function getVariantAttribute(
  variant: ProductVariant | null,
  attribute: string,
): string {
  if (!variant) return "";

  const key = Object.keys(variant.attributes).find(
    (item) => item.toLowerCase() === attribute.toLowerCase(),
  );

  return key ? normalizeVariantValue(variant.attributes[key]) : "";
}

// ==========================================
// GET PRODUCT VARIANTS
// ==========================================

export function getProductVariants(product: Product): ProductVariant[] {
  return (product.variants ?? []).filter(
    (variant) =>
      Boolean(variant.id) &&
      Number.isFinite(variant.price) &&
      variant.price >= 0 &&
      Number.isInteger(variant.stock) &&
      variant.stock >= 0,
  );
}

// ==========================================
// DEFAULT VARIANT
// ==========================================

export function getDefaultProductVariant(
  product: Product,
): ProductVariant | null {
  const variants = getProductVariants(product);

  return variants.find((variant) => variant.stock > 0) ?? variants[0] ?? null;
}

// ==========================================
// ATTRIBUTE OPTIONS
// ==========================================

export function getVariantAttributeOptions(
  variants: ProductVariant[],
): Record<string, string[]> {
  const options = new Map<string, Set<string>>();

  variants.forEach((variant) => {
    Object.entries(variant.attributes).forEach(([key, value]) => {
      const normalized = normalizeVariantValue(value);

      if (!normalized) return;

      if (!options.has(key)) {
        options.set(key, new Set());
      }

      options.get(key)?.add(normalized);
    });
  });

  return Object.fromEntries(
    Array.from(options.entries()).map(([key, values]) => [
      key,
      Array.from(values),
    ]),
  );
}

// ==========================================
// VARIANT PRICE
// ==========================================

export function getVariantPrice(
  product: Product,
  variant: ProductVariant | null,
): number {
  return variant?.price ?? product.price;
}

export function getVariantOriginalPrice(
  product: Product,
  variant: ProductVariant | null,
): number {
  if (!variant) {
    return product.originalPrice;
  }

  return Math.max(variant.price, variant.originalPrice ?? variant.price);
}

// ==========================================
// VARIANT STOCK
// ==========================================

export function getVariantStock(
  product: Product,
  variant: ProductVariant | null,
): number {
  if (!product.isActive) return 0;

  if (variant) return variant.stock;

  if (product.variants?.length) return 0;

  return product.inStock ? product.stock : 0;
}

// ==========================================
// VARIANT IMAGE
// ==========================================

export function getVariantImage(
  product: Product,
  variant: ProductVariant | null,
): string {
  return variant?.image || product.image;
}

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function ProductVariants({
  product,

  selectedVariant,

  onChange,

  showPrice = false,

  showStock = true,

  disabled = false,

  className = "",
}: ProductVariantsProps) {
  const variants = getProductVariants(product);

  const activeVariant =
    variants.find((variant) => variant.id === selectedVariant?.id) ?? null;

  const attributes = getVariantAttributeOptions(variants);

  const stock = getVariantStock(product, activeVariant);

  if (variants.length === 0) {
    return null;
  }

  // ========================================
  // FIND MATCHING VARIANT
  // ========================================

  const findMatchingVariant = (
    attribute: string,
    value: string,
  ): ProductVariant | null => {
    const candidates = variants.filter(
      (variant) => getVariantAttribute(variant, attribute) === value,
    );

    if (candidates.length === 0) {
      return null;
    }

    const getMatchScore = (variant: ProductVariant) =>
      Object.keys(attributes)
        .filter((key) => key !== attribute)
        .filter(
          (key) =>
            getVariantAttribute(variant, key) ===
            getVariantAttribute(activeVariant, key),
        ).length;

    const sorted = [...candidates].sort((a, b) => {
      const score = getMatchScore(b) - getMatchScore(a);

      if (score !== 0) return score;

      return Number(b.stock > 0) - Number(a.stock > 0);
    });

    return sorted[0] ?? null;
  };

  // ========================================
  // CHANGE ATTRIBUTE
  // ========================================

  const handleAttributeChange = (attribute: string, value: string) => {
    if (disabled) return;

    const variant = findMatchingVariant(attribute, value);

    if (variant) {
      onChange(variant);
    }
  };

  // ========================================
  // RENDER
  // ========================================

  return (
    <section
      className={`
        space-y-6 border-y
        border-[#DED9D3] py-6
        ${className}
      `}
    >
      <div>
        <p
          className="
            text-xs font-semibold
            uppercase tracking-[0.2em]
            text-[#800020]
          "
        >
          Customize your selection
        </p>

        <h3
          className="
            mt-1 text-lg font-semibold
            text-[#171717]
          "
        >
          Product Options
        </h3>
      </div>

      {/* DYNAMIC ATTRIBUTES */}

      {Object.entries(attributes).map(([attribute, values]) => {
        const selectedValue = getVariantAttribute(activeVariant, attribute);

        const isColor = attribute.toLowerCase() === "color";

        return (
          <div key={attribute} className="space-y-3">
            <div
              className="
                  flex flex-wrap items-center
                  gap-2 text-sm
                "
            >
              <span className="font-semibold">
                {formatVariantLabel(attribute)}:
              </span>

              <span className="text-[#77716B]">
                {selectedValue
                  ? formatVariantLabel(selectedValue)
                  : "Select an option"}
              </span>
            </div>

            <div
              className="
                  flex flex-wrap
                  items-center gap-3
                "
            >
              {values.map((value) => {
                const isSelected = selectedValue === value;

                const matchingVariant = findMatchingVariant(attribute, value);

                const unavailable =
                  !matchingVariant || matchingVariant.stock <= 0;

                const hex = colorMap[value.toLowerCase()];

                // COLOR SWATCH

                if (isColor && hex) {
                  return (
                    <button
                      key={value}
                      type="button"
                      disabled={disabled}
                      aria-pressed={isSelected}
                      aria-label={`${value}${
                        unavailable ? " - out of stock" : ""
                      }`}
                      title={unavailable ? `${value} - Out of stock` : value}
                      onClick={() => handleAttributeChange(attribute, value)}
                      className="
                          flex flex-col
                          items-center gap-2
                          disabled:opacity-50
                        "
                    >
                      <span
                        className={`
                            relative flex h-12
                            w-12 items-center
                            justify-center
                            rounded-full
                            border-2 p-1
                            transition-all

                            ${
                              isSelected
                                ? "border-[#800020]"
                                : "border-[#DED9D3] hover:border-[#D4A64E]"
                            }
                          `}
                      >
                        <span
                          className="
                              flex h-full w-full
                              items-center
                              justify-center
                              rounded-full
                              border border-black/10
                            "
                          style={{
                            backgroundColor: hex,
                          }}
                        >
                          {isSelected && (
                            <Check
                              size={17}
                              className={
                                value.toLowerCase() === "white"
                                  ? "text-black"
                                  : "text-white"
                              }
                            />
                          )}
                        </span>

                        {unavailable && (
                          <span
                            className="
                                absolute left-1
                                right-1 top-1/2
                                h-0.5 -rotate-45
                                bg-[#800020]
                              "
                          />
                        )}
                      </span>

                      <span
                        className="
                            text-[11px]
                            text-[#77716B]
                          "
                      >
                        {formatVariantLabel(value)}
                      </span>
                    </button>
                  );
                }

                // SIZE / MATERIAL / OTHER OPTIONS

                return (
                  <button
                    key={value}
                    type="button"
                    disabled={disabled}
                    aria-pressed={isSelected}
                    title={unavailable ? "Out of stock" : value}
                    onClick={() => handleAttributeChange(attribute, value)}
                    className={`
                        relative min-h-11
                        rounded-lg border
                        px-4 py-2
                        text-sm font-medium
                        transition-all
                        disabled:opacity-50

                        ${
                          isSelected
                            ? "border-[#800020] bg-[#800020] text-white"
                            : "border-[#DED9D3] bg-white text-[#171717] hover:border-[#800020]"
                        }

                        ${unavailable ? "line-through opacity-60" : ""}
                      `}
                  >
                    {formatVariantLabel(value)}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* EXACT VARIANT SELECTION */}

      <div className="space-y-2">
        <label
          htmlFor={`variant-${product.id}`}
          className="text-sm font-semibold"
        >
          Available Variants
        </label>

        <select
          id={`variant-${product.id}`}
          value={activeVariant?.id ?? ""}
          disabled={disabled}
          onChange={(event) => {
            const variant = variants.find(
              (item) => item.id === event.target.value,
            );

            if (variant) {
              onChange(variant);
            }
          }}
          className="
            w-full rounded-xl
            border border-[#DED9D3]
            bg-white px-4 py-3
            text-sm outline-none
            focus:border-[#800020]
          "
        >
          <option value="" disabled>
            Select a variant
          </option>

          {variants.map((variant) => (
            <option key={variant.id} value={variant.id}>
              {variant.name}
              {variant.stock <= 0 ? " — Out of stock" : ""}
            </option>
          ))}
        </select>
      </div>

      {/* SELECTED VARIANT SUMMARY */}

      {activeVariant && (
        <div
          aria-live="polite"
          className="
            space-y-3 rounded-xl
            border border-[#DED9D3]
            bg-[#F5F1EC] p-4
          "
        >
          <div
            className="
              flex items-start gap-3
            "
          >
            <Package
              size={21}
              className="
                mt-1 shrink-0
                text-[#800020]
              "
            />

            <div>
              <p
                className="
                  text-sm font-semibold
                  text-[#171717]
                "
              >
                {activeVariant.name}
              </p>

              <p
                className="
                  mt-1 text-xs
                  text-[#77716B]
                "
              >
                SKU: {activeVariant.sku}
              </p>
            </div>
          </div>

          {showPrice && (
            <div
              className="
                flex flex-wrap
                items-center gap-3
              "
            >
              <span
                className="
                  text-xl font-bold
                  text-[#800020]
                "
              >
                ₹{activeVariant.price.toLocaleString("en-IN")}
              </span>

              {getVariantOriginalPrice(product, activeVariant) >
                activeVariant.price && (
                <span
                  className="
                    text-sm line-through
                    text-[#77716B]
                  "
                >
                  ₹
                  {getVariantOriginalPrice(
                    product,
                    activeVariant,
                  ).toLocaleString("en-IN")}
                </span>
              )}
            </div>
          )}

          {showStock && (
            <div
              className={`
                flex items-center gap-2
                text-xs font-semibold

                ${
                  stock === 0
                    ? "text-red-600"
                    : stock <= 5
                      ? "text-amber-600"
                      : "text-green-700"
                }
              `}
            >
              <span
                className="
                  h-2 w-2 rounded-full
                  bg-current
                "
              />

              {stock === 0
                ? "Out of Stock"
                : stock <= 5
                  ? `Only ${stock} left in stock`
                  : "In Stock"}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
