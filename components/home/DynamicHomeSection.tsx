"use client";

import {
  useEffect,
  useState,
  type ReactNode,
} from "react";

import Link from "next/link";

import {
  Loader2,
  RefreshCw,
  AlertCircle,
  Crown,
  ArrowRight,
} from "lucide-react";

// ==========================================
// HOMEPAGE COMPONENTS
// ==========================================

import HeroSlider, {
  type HeroBanner,
} from "@/components/home/HeroSlider";

import ShopByCategory, {
  type HomeCategory,
} from "@/components/home/ShopByCategory";

import FeaturedProducts, {
  HomeProductSection,
  type HomeProductSettings,
} from "@/components/home/FeaturedProducts";

import NewArrivals from "@/components/home/NewArrivals";
import BestSellers from "@/components/home/BestSellers";
import TrendingProducts from "@/components/home/TrendingProducts";

import MenCollection from "@/components/home/MenCollection";
import WomenCollection from "@/components/home/WomenCollection";

import FlashSale from "@/components/home/FlashSale";

import PromotionalBanner, {
  type PromotionalBannerItem,
} from "@/components/home/PromotionalBanner";

import CustomerReviews, {
  type CustomerReview,
} from "@/components/home/CustomerReviews";

import WhyChooseUs, {
  type StoreBenefit,
} from "@/components/home/WhyChooseUs";

import Newsletter from "@/components/home/Newsletter";

import SafeImage from "@/components/common/SafeImage";

// ==========================================
// SERVICES
// ==========================================

import {
  getAllHomepageSections,
  getHomepageSectionProducts,
} from "@/services/homepage.service";

import {
  getProducts,
} from "@/services/product.service";

// ==========================================
// TYPES
// ==========================================

import type {
  HomeSection,
} from "@/types/homepage";

import type {
  Product,
} from "@/types/product";

// ==========================================
// HOMEPAGE BRAND TYPE
// ==========================================

export interface HomeBrand {
  id: string;
  name: string;
  slug: string;

  image?: string;
  href?: string;

  isActive?: boolean;
  sortOrder?: number;
}

// ==========================================
// DYNAMIC HOMEPAGE PROPS
// ==========================================

export interface DynamicHomePageProps {
  sections?: HomeSection[];

  products?: Product[];

  heroBanners?: HeroBanner[];

  promotionalBanners?: PromotionalBannerItem[];

  categories?: HomeCategory[];

  brands?: HomeBrand[];

  reviews?: CustomerReview[];

  benefits?: StoreBenefit[];

  showLoading?: boolean;

  showError?: boolean;

  animated?: boolean;

  refreshInterval?: number;

  className?: string;
}

// ==========================================
// HOMEPAGE DATA STATE
// ==========================================

interface HomepageData {
  sections: HomeSection[];

  products: Product[];

  sectionProducts: Record<string, Product[]>;
}

const initialHomepageData: HomepageData = {
  sections: [],
  products: [],
  sectionProducts: {},
};

// ==========================================
// PRODUCT SECTION TYPES
// ==========================================

const productSectionTypes = new Set([
  "featured-products",
  "new-arrivals",
  "best-sellers",
  "trending",
  "flash-sale",
  "custom-products",
]);

// ==========================================
// COMPACT SECTION SPACING
// ==========================================

const sectionSpacingClasses = {
  small: "py-4 sm:py-5 lg:py-6",

  medium: "py-5 sm:py-6 lg:py-8",

  large: "py-6 sm:py-8 lg:py-10",
};

// ==========================================
// SECTION VISIBILITY
// ==========================================

export function isHomeSectionVisible(
  section: HomeSection,
  currentTime: number,
): boolean {
  if (!section.isActive) {
    return false;
  }

  if (section.startDate) {
    const startTime = Date.parse(
      section.startDate,
    );

    if (
      !Number.isFinite(startTime) ||
      currentTime < startTime
    ) {
      return false;
    }
  }

  if (section.endDate) {
    const endTime = Date.parse(
      section.endDate,
    );

    if (
      !Number.isFinite(endTime) ||
      currentTime >= endTime
    ) {
      return false;
    }
  }

  return true;
}

// ==========================================
// PREPARE HOMEPAGE SECTIONS
// ==========================================

export function prepareHomeSections(
  sections: HomeSection[],
  currentTime: number,
): HomeSection[] {
  const uniqueSections = Array.from(
    new Map(
      sections.map((section) => [
        section.id,
        section,
      ]),
    ).values(),
  );

  return uniqueSections
    .filter((section) =>
      isHomeSectionVisible(
        section,
        currentTime,
      ),
    )
    .sort(
      (a, b) => a.sortOrder - b.sortOrder,
    );
}

// ==========================================
// RESOLVE PRODUCT SETTINGS
// ==========================================

export function resolveHomeProductSettings(
  section: HomeSection,
  animated = true,
): HomeProductSettings {
  const settings = section.settings;

  const columns = settings.columns;

  const tabletColumns =
    settings.tabletColumns;

  const mobileColumns =
    settings.mobileColumns;

  const spacing = settings.spacing;

  const defaultLimit =
    section.type === "collections" ? 4 : 8;

  return {
    limit: Number.isFinite(settings.limit)
      ? Math.min(
          100,
          Math.max(
            1,
            Math.floor(
              settings.limit ?? defaultLimit,
            ),
          ),
        )
      : defaultLimit,

    columns:
      columns === 2 ||
      columns === 3 ||
      columns === 4 ||
      columns === 5 ||
      columns === 6
        ? columns
        : 4,

    tabletColumns:
      tabletColumns === 2 ||
      tabletColumns === 3 ||
      tabletColumns === 4
        ? tabletColumns
        : 3,

    mobileColumns:
      mobileColumns === 1 ||
      mobileColumns === 2
        ? mobileColumns
        : 2,

    showTitle:
      settings.showTitle ?? true,

    showDescription:
      settings.showDescription ?? true,

    showViewAll:
      settings.showViewAll ?? true,

    showPrice:
      settings.showProductPrice ??
      settings.showPrice ??
      true,

    showRating:
      settings.showProductRating ??
      settings.showRating ??
      true,

    showAddToCart:
      settings.showAddToCart ?? true,

    showWishlist:
      settings.showWishlist ?? true,

    balanceCategories:
      settings.balanceCategories ?? true,

    spacing:
      spacing === "small" ||
      spacing === "medium" ||
      spacing === "large"
        ? spacing
        : "small",

    animated,
  };
}

// ==========================================
// RESOLVE SECTION BACKGROUND
// ==========================================

function resolveSectionBackground(
  section: HomeSection,
): "white" | "cream" {
  return section.theme === "ivory"
    ? "cream"
    : "white";
}

// ==========================================
// RESOLVE NEWSLETTER BACKGROUND
// ==========================================

function resolveNewsletterBackground(
  section: HomeSection,
): "white" | "cream" | "dark" | "burgundy" {
  switch (section.theme) {
    case "dark":
      return "dark";

    case "ruby":
      return "burgundy";

    case "ivory":
      return "cream";

    default:
      return "white";
  }
}

// ==========================================
// PREPARE PRODUCT-BASED BRANDS
// ==========================================

export function getHomepageBrands(
  products: Product[],
): HomeBrand[] {
  const brandMap = new Map<
    string,
    HomeBrand
  >();

  for (const product of products) {
    if (
      !product.isActive ||
      !product.brand?.trim()
    ) {
      continue;
    }

    const name = product.brand.trim();

    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

    const id =
      product.brandId || slug || name;

    if (brandMap.has(id)) {
      continue;
    }

    brandMap.set(id, {
      id,

      name,

      slug,

      href: `/search?q=${encodeURIComponent(name)}`,

      isActive: true,
    });
  }

  return Array.from(
    brandMap.values(),
  ).sort((a, b) =>
    a.name.localeCompare(b.name),
  );
}

// ==========================================
// BRAND SECTION PROPS
// ==========================================

interface HomeBrandSectionProps {
  section: HomeSection;

  brands: HomeBrand[];
}

// ==========================================
// BRAND RESPONSIVE GRID
// ==========================================

const brandDesktopColumns = {
  2: "lg:grid-cols-2",
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
  5: "lg:grid-cols-5",
  6: "lg:grid-cols-6",
};

const brandTabletColumns = {
  2: "md:grid-cols-2",
  3: "md:grid-cols-3",
  4: "md:grid-cols-4",
};

const brandMobileColumns = {
  1: "grid-cols-1",
  2: "grid-cols-2",
};

// ==========================================
// COMPACT BRAND SECTION
// ==========================================

export function HomeBrandSection({
  section,
  brands,
}: HomeBrandSectionProps) {
  const settings =
    resolveHomeProductSettings(section);

  const isDark =
    section.theme === "dark";

  const visibleBrands = Array.from(
    new Map(
      brands
        .filter(
          (brand) =>
            brand.isActive !== false &&
            Boolean(brand.name?.trim()),
        )
        .map((brand) => [
          brand.id,
          brand,
        ]),
    ).values(),
  )
    .sort(
      (a, b) =>
        (a.sortOrder ?? 999) -
        (b.sortOrder ?? 999),
    )
    .slice(0, settings.limit ?? 12);

  if (visibleBrands.length === 0) {
    return null;
  }

  const spacingClass =
    sectionSpacingClasses[
      settings.spacing ?? "small"
    ];

  const gridClasses = [
    "grid items-stretch gap-2.5 sm:gap-3 lg:gap-4",

    brandMobileColumns[
      settings.mobileColumns ?? 2
    ],

    brandTabletColumns[
      settings.tabletColumns ?? 3
    ],

    brandDesktopColumns[
      settings.columns ?? 6
    ],
  ].join(" ");

  return (
    <section
      aria-label={
        section.title ?? "Shop By Brand"
      }
      className={`
        w-full
        ${spacingClass}
        ${
          isDark
            ? "bg-[#171717] text-white"
            : "bg-[#F5F1EC] text-[#171717]"
        }
      `}
    >
      <div
        className="
          mx-auto w-full max-w-[1440px]
          px-3 sm:px-5 lg:px-8
        "
      >
        {/* =============================
            SECTION HEADER
        ============================= */}

        {(settings.showTitle ||
          settings.showDescription) && (
          <div
            className="
              mb-3 text-center
              sm:mb-4
            "
          >
            {settings.showTitle && (
              <>
                <p
                  className="
                    mb-1 text-[10px]
                    font-semibold uppercase
                    tracking-[0.18em]
                    text-[#D4A64E]
                  "
                >
                  {section.subtitle ??
                    "Discover the Names"}
                </p>

                <h2
                  className="
                    font-serif text-xl
                    font-semibold leading-tight
                    sm:text-2xl
                    lg:text-[28px]
                  "
                >
                  {section.title ??
                    "Shop By Brand"}
                </h2>

                <div
                  className="
                    mx-auto mt-1.5
                    h-0.5 w-8
                    bg-[#D4A64E]
                  "
                />
              </>
            )}

            {settings.showDescription &&
              section.description && (
                <p
                  className={`
                    mx-auto mt-1.5
                    max-w-xl text-xs
                    leading-relaxed
                    sm:text-[13px]
                    ${
                      isDark
                        ? "text-white/70"
                        : "text-[#77716B]"
                    }
                  `}
                >
                  {section.description}
                </p>
              )}
          </div>
        )}

        {/* =============================
            BRAND GRID
        ============================= */}

        <div className={gridClasses}>
          {visibleBrands.map((brand) => (
            <Link
              key={brand.id}
              href={
                brand.href ??
                `/search?q=${encodeURIComponent(brand.name)}`
              }
              className={`
                group flex min-h-[88px]
                min-w-0 flex-col
                items-center justify-center
                gap-2 rounded-lg border
                p-2.5 text-center
                transition-all duration-200
                sm:min-h-[100px]
                hover:shadow-sm
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-[#D4A64E]
                ${
                  isDark
                    ? "border-white/10 bg-white/5 hover:border-[#D4A64E]"
                    : "border-[#DED9D3] bg-white hover:border-[#850A20]"
                }
              `}
            >
              {/* BRAND IMAGE */}

              {brand.image ? (
                <div
                  className="
                    relative h-10
                    w-full max-w-24
                    sm:h-12
                  "
                >
                  <SafeImage
                    src={brand.image}
                    alt={brand.name}
                    fill
                    objectFit="contain"
                    rounded="none"
                    sizes="96px"
                    showSkeleton={false}
                    showBrand={false}
                    containerClassName="h-full w-full"
                  />
                </div>
              ) : (
                <Crown
                  size={24}
                  strokeWidth={1.5}
                  className="text-[#D4A64E]"
                />
              )}

              {/* BRAND NAME */}

              <span
                className={`
                  max-w-full break-words
                  text-xs font-semibold
                  sm:text-[13px]
                  transition-colors
                  ${
                    isDark
                      ? "group-hover:text-[#D4A64E]"
                      : "group-hover:text-[#850A20]"
                  }
                `}
              >
                {brand.name}
              </span>
            </Link>
          ))}
        </div>

        {/* =============================
            VIEW ALL BRANDS
        ============================= */}

        {settings.showViewAll && (
          <div
            className="
              mt-3 flex justify-center
              sm:mt-4
            "
          >
            <Link
              href={
                section.buttonHref ??
                "/brands"
              }
              className="
                group inline-flex min-h-9
                items-center justify-center
                gap-1.5 rounded-md
                border border-[#D4A64E]
                bg-[#D4A64E]
                px-4 py-1.5
                text-xs font-semibold
                text-[#171717]
                transition-colors
                hover:bg-[#E5BB70]
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-[#850A20]
              "
            >
              {section.buttonText ??
                "Explore All Brands"}

              <ArrowRight
                size={14}
                className="
                  transition-transform
                  group-hover:translate-x-0.5
                "
              />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

// ==========================================
// HOMEPAGE LOADING STATE
// ==========================================

function HomepageLoading() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="
        flex min-h-[45vh]
        flex-col items-center
        justify-center gap-3
        bg-[#F5F1EC]
        px-4 py-8 text-center
      "
    >
      <div
        className="
          flex h-16 w-16
          items-center justify-center
          rounded-full bg-white
          shadow-sm
        "
      >
        <Crown
          size={34}
          strokeWidth={1.5}
          className="text-[#D4A64E]"
        />
      </div>

      <h2
        className="
          font-serif text-xl
          font-semibold
          text-[#171717]
          sm:text-2xl
        "
      >
        Ruby Watch
      </h2>

      <Loader2
        size={22}
        className="
          animate-spin
          text-[#850A20]
        "
      />

      <p className="text-xs text-[#77716B] sm:text-sm">
        Loading your shopping experience...
      </p>
    </div>
  );
}

// ==========================================
// HOMEPAGE ERROR PROPS
// ==========================================

interface HomepageErrorProps {
  onRetry: () => void;
}

// ==========================================
// HOMEPAGE ERROR STATE
// ==========================================

function HomepageError({
  onRetry,
}: HomepageErrorProps) {
  return (
    <div
      role="alert"
      className="
        flex min-h-[40vh]
        flex-col items-center
        justify-center gap-3
        bg-[#F5F1EC]
        px-4 py-8 text-center
      "
    >
      <div
        className="
          flex h-14 w-14
          items-center justify-center
          rounded-full bg-red-50
        "
      >
        <AlertCircle
          size={28}
          className="text-[#850A20]"
        />
      </div>

      <h2
        className="
          font-serif text-xl
          font-semibold
          text-[#171717]
          sm:text-2xl
        "
      >
        Unable to Load Homepage
      </h2>

      <p
        className="
          max-w-md text-xs
          leading-relaxed
          text-[#77716B]
          sm:text-sm
        "
      >
        Something went wrong while loading
        the homepage. Please try again.
      </p>

      <button
        type="button"
        onClick={onRetry}
        className="
          inline-flex min-h-9
          items-center justify-center
          gap-1.5 rounded-md
          bg-[#850A20]
          px-4 py-2
          text-xs font-semibold
          text-white
          transition-colors
          hover:bg-[#650817]
          focus-visible:outline-none
          focus-visible:ring-2
          focus-visible:ring-[#D4A64E]
          focus-visible:ring-offset-2
        "
      >
        <RefreshCw size={14} />

        Try Again
      </button>
    </div>
  );
}

// ==========================================
// EMPTY HOMEPAGE STATE
// ==========================================

function EmptyHomepage() {
  return (
    <div
      className="
        flex min-h-[35vh]
        flex-col items-center
        justify-center gap-3
        bg-[#F5F1EC]
        px-4 py-8 text-center
      "
    >
      <Crown
        size={34}
        strokeWidth={1.5}
        className="text-[#D4A64E]"
      />

      <h2
        className="
          font-serif text-xl
          font-semibold
          text-[#171717]
          sm:text-2xl
        "
      >
        Welcome to Ruby Watch
      </h2>

      <p className="text-xs text-[#77716B] sm:text-sm">
        Our collections will be available
        here soon.
      </p>
    </div>
  );
}

// ==========================================
// FILTER SECTION PRODUCTS
// ==========================================

function filterSectionProducts(
  products: Product[],
  section: HomeSection,
): Product[] {
  let items = products.filter(
    (product) => product.isActive,
  );

  if (section.categoryIds?.length) {
    items = items.filter((product) =>
      section.categoryIds?.includes(
        product.categoryId,
      ),
    );
  }

  if (section.brandIds?.length) {
    items = items.filter(
      (product) =>
        product.brandId !== undefined &&
        section.brandIds?.includes(
          product.brandId,
        ),
    );
  }

  if (section.productIds?.length) {
    items = items.filter((product) =>
      section.productIds?.includes(
        product.id,
      ),
    );
  }

  return Array.from(
    new Map(
      items.map((product) => [
        product.id,
        product,
      ]),
    ).values(),
  );
}

// ==========================================
// MAIN DYNAMIC HOMEPAGE
// ==========================================

export function DynamicHomePage({
  sections: providedSections,

  products: providedProducts,

  heroBanners,

  promotionalBanners,

  categories,

  brands,

  reviews = [],

  benefits,

  showLoading = true,

  showError = true,

  animated = true,

  refreshInterval = 60000,

  className = "",
}: DynamicHomePageProps) {
  // ========================================
  // HOMEPAGE STATE
  // ========================================

  const [data, setData] =
    useState<HomepageData>(
      initialHomepageData,
    );

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  const [retryCount, setRetryCount] =
    useState(0);

  const [currentTime, setCurrentTime] =
    useState<number | null>(null);

  // ========================================
  // LOAD HOMEPAGE DATA
  // ========================================

  useEffect(() => {
    let cancelled = false;

    let requestInProgress = false;

    const loadHomepage = async () => {
      if (
        requestInProgress ||
        cancelled
      ) {
        return;
      }

      requestInProgress = true;

      try {
        const [
          loadedSections,
          loadedProducts,
        ] = await Promise.all([
          providedSections ??
            getAllHomepageSections(),

          providedProducts ??
            getProducts(),
        ]);

        if (cancelled) {
          return;
        }

        const now = Date.now();

        const visibleSections =
          prepareHomeSections(
            loadedSections,
            now,
          );

        const productSections =
          visibleSections.filter(
            (section) =>
              productSectionTypes.has(
                section.type,
              ),
          );

        // ==================================
        // LOAD SECTION-SPECIFIC PRODUCTS
        // ==================================

        const entries = await Promise.all(
          productSections.map(
            async (section) => {
              let items: Product[];

              if (
                providedProducts !==
                  undefined ||
                providedSections !==
                  undefined
              ) {
                items =
                  filterSectionProducts(
                    loadedProducts,
                    section,
                  );
              } else {
                items =
                  await getHomepageSectionProducts(
                    section.id,
                  );
              }

              return [
                section.id,
                items,
              ] as const;
            },
          ),
        );

        if (cancelled) {
          return;
        }

        // ==================================
        // UPDATE HOMEPAGE STATE
        // ==================================

        setData({
          sections: loadedSections,

          products: loadedProducts,

          sectionProducts:
            Object.fromEntries(entries),
        });

        setCurrentTime(now);

        setError(null);
      } catch (loadError) {
        if (cancelled) {
          return;
        }

        setError(
          loadError instanceof Error
            ? loadError.message
            : "Unable to load homepage.",
        );
      } finally {
        requestInProgress = false;

        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    // ======================================
    // INITIAL DATA LOAD
    // ======================================

    void loadHomepage();

    // ======================================
    // AUTOMATIC DATA REFRESH
    // ======================================

    const safeInterval =
      Number.isFinite(refreshInterval)
        ? Math.max(
            10000,
            refreshInterval,
          )
        : 60000;

    const timer = window.setInterval(
      () => {
        void loadHomepage();
      },
      safeInterval,
    );

    // ======================================
    // CLEANUP
    // ======================================

    return () => {
      cancelled = true;

      window.clearInterval(timer);
    };
  }, [
    providedSections,
    providedProducts,
    refreshInterval,
    retryCount,
  ]);

  // ========================================
  // RETRY HOMEPAGE LOADING
  // ========================================

  const handleRetry = () => {
    setLoading(true);

    setError(null);

    setRetryCount(
      (previous) => previous + 1,
    );
  };

  // ========================================
  // PREPARE ACTIVE SECTIONS
  // ========================================

  const visibleSections =
    currentTime === null
      ? []
      : prepareHomeSections(
          data.sections,
          currentTime,
        );

  // ========================================
  // PREPARE HOMEPAGE BRANDS
  // ========================================

  const homepageBrands =
    brands ??
    getHomepageBrands(data.products);

  // ========================================
  // DYNAMIC SECTION RENDERER
  // ========================================

  const renderSection = (
    section: HomeSection,
  ): ReactNode => {
    const settings =
      resolveHomeProductSettings(
        section,
        animated,
      );

    const background =
      resolveSectionBackground(section);

    const sectionProducts =
      data.sectionProducts[section.id] ??
      [];

    const commonProductProps = {
      ...settings,

      products: sectionProducts,

      title: section.title,

      subtitle: section.subtitle,

      description: section.description,

      viewAllHref: section.buttonHref,

      viewAllText: section.buttonText,
    };

    switch (section.type) {
      // ====================================
      // HERO SLIDER
      // ====================================

      case "hero":
        return (
          <HeroSlider
            banners={heroBanners}
            autoPlay={
              section.settings.autoplay ??
              true
            }
            interval={
              section.settings
                .autoplayDelay ?? 6000
            }
            showArrows={
              section.settings
                .showArrows ?? true
            }
            showDots={
              section.settings.showDots ??
              true
            }
          />
        );

      // ====================================
      // TRUST BENEFITS
      // ====================================

      case "trust-benefits":
        return (
          <WhyChooseUs
            benefits={benefits}
            title={section.title}
            subtitle={section.subtitle}
            description={section.description}
            limit={section.settings.limit}
            columns={4}
            mobileColumns={2}
            variant="minimal"
            background={background}
            showTitle={
              section.settings.showTitle ??
              false
            }
            showDescription={
              section.settings
                .showDescription ?? false
            }
            showLinks={false}
            spacing={settings.spacing}
            animated={animated}
          />
        );

      // ====================================
      // SHOP BY CATEGORY
      // ====================================

      case "categories": {
        const categoryColumns =
          section.settings.columns;

        const resolvedCategoryColumns =
          categoryColumns === 2 ||
          categoryColumns === 3 ||
          categoryColumns === 4 ||
          categoryColumns === 6 ||
          categoryColumns === 8
            ? categoryColumns
            : 8;

        return (
          <ShopByCategory
            categories={
              section.categoryIds?.length
                ? categories?.filter(
                    (category) =>
                      section.categoryIds?.includes(
                        category.id,
                      ),
                  )
                : categories
            }
            products={
              section.categoryIds?.length
                ? data.products.filter(
                    (product) =>
                      section.categoryIds?.includes(
                        product.categoryId,
                      ),
                  )
                : data.products
            }
            title={section.title}
            subtitle={section.subtitle}
            description={section.description}
            limit={
              section.settings.limit ?? 8
            }
            columns={
              resolvedCategoryColumns
            }
            showTitle={settings.showTitle}
            showDescription={
              settings.showDescription
            }
            showViewAll={
              settings.showViewAll
            }
            viewAllHref={section.buttonHref}
            animated={animated}
          />
        );
      }

      // ====================================
      // MEN AND WOMEN COLLECTIONS
      // ====================================
case "collections": {
  const collectionProducts =
    filterSectionProducts(data.products, section);

  return (
    <>
      <MenCollection
        {...settings}
        products={collectionProducts}
        limit={4}
        columns={4}
        tabletColumns={3}
        mobileColumns={2}
        spacing="small"
        background="white"
      />

      <WomenCollection
        {...settings}
        products={collectionProducts}
        limit={4}
        columns={4}
        tabletColumns={3}
        mobileColumns={2}
        spacing="small"
        background="cream"
      />
    </>
  );
}

      // ====================================
      // FEATURED PRODUCTS
      // ====================================

      case "featured-products":
        return (
          <FeaturedProducts
            {...commonProductProps}
          />
        );

      // ====================================
      // NEW ARRIVALS
      // ====================================

      case "new-arrivals":
        return (
          <NewArrivals
            {...commonProductProps}
            background={background}
          />
        );

      // ====================================
      // BEST SELLERS
      // ====================================

      case "best-sellers":
        return (
          <BestSellers
            {...commonProductProps}
            background={background}
          />
        );

      // ====================================
      // TRENDING PRODUCTS
      // ====================================

      case "trending":
        return (
          <TrendingProducts
            {...commonProductProps}
            background={background}
          />
        );

      // ====================================
      // SHOP BY BRAND
      // ====================================

      case "brands":
        return (
          <HomeBrandSection
            section={section}
            brands={
              section.brandIds?.length
                ? homepageBrands.filter(
                    (brand) =>
                      section.brandIds?.includes(
                        brand.id,
                      ),
                  )
                : homepageBrands
            }
          />
        );

      // ====================================
      // FLASH SALE
      // ====================================

      case "flash-sale":
        if (!section.endDate) {
          return null;
        }

        return (
          <FlashSale
            {...commonProductProps}
            startDate={section.startDate}
            endDate={section.endDate}
            minimumDiscount={
              section.filters
                ?.minDiscount ?? 10
            }
            onlyInStock
            showCountdown
            hideOnExpire
          />
        );

      // ====================================
      // PROMOTIONAL BANNERS
      // ====================================

      case "promotional-banners":

      case "custom-banner":
        return (
          <PromotionalBanner
            banners={promotionalBanners}
            title={section.title}
            subtitle={section.subtitle}
            description={section.description}
            limit={section.settings.limit}
            layout={
              section.layout ===
              "full-width"
                ? "single"
                : section.layout ===
                    "split"
                  ? "double"
                  : "auto"
            }
            background={background}
            showTitle={settings.showTitle}
            showDescription={
              settings.showDescription
            }
            spacing={settings.spacing}
            animated={animated}
          />
        );

      // ====================================
      // CUSTOMER REVIEWS
      // ====================================

      case "reviews":
        return (
          <CustomerReviews
            reviews={reviews}
            title={section.title}
            subtitle={section.subtitle}
            description={section.description}
            limit={section.settings.limit}
            autoPlay={
              section.settings.autoplay ??
              true
            }
            interval={
              section.settings
                .autoplayDelay ?? 6000
            }
            showArrows={
              section.settings
                .showArrows ?? true
            }
            showDots={
              section.settings.showDots ??
              true
            }
            showTitle={settings.showTitle}
            showDescription={
              settings.showDescription
            }
            background={background}
            spacing={settings.spacing}
            animated={animated}
          />
        );

      // ====================================
      // NEWSLETTER
      // ====================================

      case "newsletter":
        return (
          <Newsletter
            title={section.title}
            subtitle={section.subtitle}
            description={
              settings.showDescription
                ? section.description
                : ""
            }
            buttonText={section.buttonText}
            background={
              resolveNewsletterBackground(
                section,
              )
            }
            spacing={settings.spacing}
            animated={animated}
            isActive={section.isActive}
          />
        );

      // ====================================
      // CUSTOM PRODUCT SECTION
      // ====================================

      case "custom-products":
        return (
          <HomeProductSection
            {...commonProductProps}
            title={
              section.title ??
              section.name
            }
            background={background}
            badge="none"
          />
        );

      // ====================================
      // UNSUPPORTED SECTION
      // ====================================

      default:
        return null;
    }
  };

  // ========================================
  // LOADING STATE
  // ========================================

  if (loading) {
    return showLoading
      ? <HomepageLoading />
      : null;
  }

  // ========================================
  // ERROR STATE
  // ========================================

  if (
    error &&
    data.sections.length === 0
  ) {
    return showError ? (
      <HomepageError
        onRetry={handleRetry}
      />
    ) : null;
  }

  // ========================================
  // EMPTY HOMEPAGE
  // ========================================

  if (visibleSections.length === 0) {
    return <EmptyHomepage />;
  }

  // ========================================
  // FINAL HOMEPAGE RENDER
  // ========================================

  return (
    <main
      id="ruby-watch-homepage"
      className={`
        min-w-0 w-full
        bg-[#F5F1EC]
        ${className}
      `}
    >
      {visibleSections.map((section) => (
        <div
          key={section.id}
          id={`home-${section.slug}`}
          data-section-type={section.type}
          className="
            min-w-0 w-full
          "
        >
          {renderSection(section)}
        </div>
      ))}
    </main>
  );
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default DynamicHomePage;