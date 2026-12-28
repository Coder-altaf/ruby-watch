"use client";

import { useEffect, useState } from "react";

import DynamicHomePage, {
  type DynamicHomePageProps,
  type HomeBrand,
} from "@/components/home/DynamicHomeSection";

import type { HeroBanner } from "@/components/home/HeroSlider";
import type { HomeCategory } from "@/components/home/ShopByCategory";

import { getCategories } from "@/services/category.service";
import { getBrands } from "@/services/brand.service";
import { getBanners } from "@/services/banner.service";

import { trustBenefits } from "@/data/homepage";

import { Crown, Loader2, RefreshCw, AlertCircle } from "lucide-react";

// ==========================================
// TYPES
// ==========================================

type PromotionalBannerItem = NonNullable<
  DynamicHomePageProps["promotionalBanners"]
>[number];

type StoreBenefit = NonNullable<DynamicHomePageProps["benefits"]>[number];

interface HomePageData {
  heroBanners: HeroBanner[];
  promotionalBanners: PromotionalBannerItem[];
  categories: HomeCategory[];
  brands: HomeBrand[];
  benefits: StoreBenefit[];
}

export interface HomePageProps {
  animated?: boolean;
  refreshInterval?: number;
  className?: string;
}

// ==========================================
// SAFE DATA HELPERS
// ==========================================

function asRecord(value: unknown): Record<string, unknown> {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }

  return {};
}

function readString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 0
    ? value.trim()
    : undefined;
}

function readNumber(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value)
    ? value
    : undefined;
}

function readBoolean(value: unknown, fallback = true): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function normalizeText(value: unknown): string {
  return (readString(value) ?? "").toLowerCase();
}

function createSlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// ==========================================
// IMAGE RESOLVER
// ==========================================

function resolveImage(record: Record<string, unknown>): string | undefined {
  return (
    readString(record.image) ??
    readString(record.imageUrl) ??
    readString(record.desktopImage) ??
    readString(record.desktopImageUrl) ??
    readString(record.bannerImage) ??
    readString(record.logo) ??
    readString(record.logoUrl) ??
    readString(record.thumbnail)
  );
}

// ==========================================
// LINK RESOLVER
// ==========================================

function resolveHref(record: Record<string, unknown>): string | undefined {
  const href =
    readString(record.buttonHref) ??
    readString(record.buttonLink) ??
    readString(record.href) ??
    readString(record.link) ??
    readString(record.linkUrl);

  if (!href) {
    return undefined;
  }

  // ========================================
  // INTERNAL ROUTES
  // ========================================

  if (href.startsWith("/") && !href.startsWith("//")) {
    const suffixIndex = href.search(/[?#]/);

    const path = suffixIndex === -1 ? href : href.slice(0, suffixIndex);

    const suffix = suffixIndex === -1 ? "" : href.slice(suffixIndex);

    const normalizedPath = path.replace(/\/+$/, "") || "/";

    // Normalize old saved collection URLs

    const routeAliases: Record<string, string> = {
      "/collections/new-arrivals": "/new-arrivals",

      "/collections/exclusive-offers": "/offers",
    };

    const canonicalPath = routeAliases[normalizedPath];

    return canonicalPath ? canonicalPath + suffix : href;
  }

  // ========================================
  // EXTERNAL ROUTES
  // ========================================

  if (/^https?:\/\//i.test(href)) {
    return href;
  }

  return undefined;
}

// ==========================================
// RECORD VISIBILITY
// ==========================================

function isVisible(record: Record<string, unknown>, now: number): boolean {
  if (!readBoolean(record.isActive)) {
    return false;
  }

  const startDate = readString(record.startDate);

  const endDate = readString(record.endDate);

  if (startDate) {
    const start = Date.parse(startDate);

    if (!Number.isFinite(start) || now < start) {
      return false;
    }
  }

  if (endDate) {
    const end = Date.parse(endDate);

    if (!Number.isFinite(end) || now >= end) {
      return false;
    }
  }

  return true;
}

// ==========================================
// SORT RECORDS
// ==========================================

function sortRecords(
  records: Record<string, unknown>[],
): Record<string, unknown>[] {
  return [...records].sort(
    (a, b) =>
      (readNumber(a.sortOrder) ?? 999) - (readNumber(b.sortOrder) ?? 999),
  );
}

// ==========================================
// BANNER TYPE
// ==========================================

function getBannerType(record: Record<string, unknown>): string {
  return [record.type, record.position, record.placement, record.bannerType]
    .map(normalizeText)
    .filter(Boolean)
    .join(" ");
}

function isHeroBanner(record: Record<string, unknown>): boolean {
  const type = getBannerType(record);

  return (
    type.includes("hero") ||
    type.includes("slider") ||
    type.includes("main-banner")
  );
}

function isPromotionalBanner(record: Record<string, unknown>): boolean {
  const type = getBannerType(record);

  return (
    !isHeroBanner(record) &&
    (type.includes("promo") ||
      type.includes("offer") ||
      type.includes("sale") ||
      type.includes("secondary"))
  );
}

// ==========================================
// HERO BANNER MAPPING
// ==========================================

export function mapHeroBanners(records: unknown[]): HeroBanner[] {
  const now = Date.now();

  return sortRecords(records.map(asRecord))
    .filter((record) => isVisible(record, now) && isHeroBanner(record))
    .flatMap((record, index) => {
      const image = resolveImage(record);

      if (!image) {
        return [];
      }

      const textAlign = normalizeText(record.textAlign);

      const theme = normalizeText(record.theme);

      const banner: HeroBanner = {
        id: readString(record.id) ?? `hero-${index + 1}`,

        title:
          readString(record.title) ??
          readString(record.name) ??
          "Discover Timeless Style",

        subtitle: readString(record.subtitle),

        description: readString(record.description),

        image,

        mobileImage:
          readString(record.mobileImage) ?? readString(record.mobileImageUrl),

        buttonText: readString(record.buttonText) ?? "Shop Now",

        buttonLink: resolveHref(record) ?? "/categories",

        secondaryButtonText: readString(record.secondaryButtonText),

        secondaryButtonLink: resolveHref({
          href: record.secondaryButtonLink ?? record.secondaryButtonHref,
        }),

        textAlign:
          textAlign === "center" || textAlign === "right" ? textAlign : "left",

        theme: theme === "light" ? "light" : "dark",

        overlayOpacity: Math.min(
          1,
          Math.max(0, readNumber(record.overlayOpacity) ?? 0.35),
        ),

        isActive: true,

        sortOrder: readNumber(record.sortOrder) ?? index + 1,
      };

      return [banner];
    });
}

// ==========================================
// PROMOTIONAL BANNER MAPPING
// ==========================================

export function mapPromotionalBanners(
  records: unknown[],
): PromotionalBannerItem[] {
  const now = Date.now();

  return sortRecords(records.map(asRecord))
    .filter((record) => isVisible(record, now) && isPromotionalBanner(record))
    .flatMap((record, index) => {
      const image = resolveImage(record);

      if (!image) {
        return [];
      }

      // ====================================
      // IDENTIFY NEW ARRIVALS BANNER
      // ====================================

      const bannerId = readString(record.id);

      const bannerTitle = normalizeText(record.title ?? record.name);

      const isNewArrivalsBanner =
        bannerId === "banner-promotion-001" ||
        bannerTitle === "new arrivals" ||
        /(?:^|\/)new-arrivals(?:-banner)?\.[a-z0-9]+(?:[?#].*)?$/i.test(image);

      // ====================================
      // RESOLVE CORRECT BANNER ROUTE
      // ====================================

      const href =
        resolveHref(record) ??
        (isNewArrivalsBanner ? "/new-arrivals" : "/offers");

      // ====================================
      // PROMOTIONAL BANNER DATA
      // ====================================

      const banner = {
        id: readString(record.id) ?? `promotion-${index + 1}`,

        title:
          readString(record.title) ??
          readString(record.name) ??
          "Discover Exclusive Offers",

        subtitle: readString(record.subtitle),

        description: readString(record.description),

        image,

        mobileImage: readString(record.mobileImage),

        buttonText: readString(record.buttonText) ?? "Explore Now",

        href,

        badge: readString(record.badge),

        theme: normalizeText(record.theme) === "light" ? "light" : "dark",

        isActive: true,

        sortOrder: readNumber(record.sortOrder) ?? index + 1,
      } satisfies PromotionalBannerItem;

      return [banner];
    });
}

// ==========================================
// CATEGORY MAPPING
// ==========================================

export function mapHomeCategories(records: unknown[]): HomeCategory[] {
  const now = Date.now();

  return sortRecords(records.map(asRecord))
    .filter((record) => isVisible(record, now))
    .flatMap((record, index) => {
      const name = readString(record.name);

      if (!name) {
        return [];
      }

      const slug = readString(record.slug) ?? createSlug(name);

      if (!slug) {
        return [];
      }

      const category: HomeCategory = {
        id: readString(record.id) ?? slug,

        name,

        slug,

        image: resolveImage(record),

        description: readString(record.description),

        href: resolveHref(record) ?? `/${encodeURIComponent(slug)}`,

        productCount: readNumber(record.productCount),

        isActive: true,

        sortOrder: readNumber(record.sortOrder) ?? index + 1,
      };

      return [category];
    });
}

// ==========================================
// BRAND MAPPING
// ==========================================

export function mapHomeBrands(records: unknown[]): HomeBrand[] {
  const now = Date.now();

  return sortRecords(records.map(asRecord))
    .filter((record) => isVisible(record, now))
    .flatMap((record, index) => {
      const name = readString(record.name);

      if (!name) {
        return [];
      }

      const slug = readString(record.slug) ?? createSlug(name);

      if (!slug) {
        return [];
      }

      const brand: HomeBrand = {
        id: readString(record.id) ?? slug,

        name,

        slug,

        image:
          readString(record.logo) ??
          readString(record.logoUrl) ??
          resolveImage(record),

        href: resolveHref(record) ?? `/brands/${encodeURIComponent(slug)}`,

        isActive: true,

        sortOrder: readNumber(record.sortOrder) ?? index + 1,
      };

      return [brand];
    });
}

// ==========================================
// LOAD HOMEPAGE CONTENT
// ==========================================

export async function loadHomePageData(): Promise<HomePageData> {
  const [bannerRecords, categoryRecords, brandRecords] = await Promise.all([
    getBanners(),
    getCategories(),
    getBrands(),
  ]);

  return {
    heroBanners: mapHeroBanners(bannerRecords),

    promotionalBanners: mapPromotionalBanners(bannerRecords),

    categories: mapHomeCategories(categoryRecords),

    brands: mapHomeBrands(brandRecords),

    benefits: trustBenefits
      .filter((benefit) => benefit.isActive)
      .sort((a, b) => a.sortOrder - b.sortOrder),
  };
}

// ==========================================
// LOADING COMPONENT
// ==========================================

function HomePageLoading() {
  return (
    <div
      role="status"
      className="
        flex min-h-[65vh]
        flex-col items-center
        justify-center gap-4
        bg-[#F5F1EC]
        px-4 text-center
      "
    >
      <Crown size={48} strokeWidth={1.4} className="text-[#D4A64E]" />

      <h1
        className="
          font-serif text-3xl
          font-semibold
          text-[#0D0D0D]
        "
      >
        Ruby Watch
      </h1>

      <p
        className="
          text-xs uppercase
          tracking-[0.25em]
          text-[#800020]
        "
      >
        Timeless Elegance
      </p>

      <Loader2
        size={26}
        className="
          mt-2 animate-spin
          text-[#800020]
        "
      />

      <p className="text-sm text-gray-500">
        Preparing your shopping experience...
      </p>
    </div>
  );
}

// ==========================================
// ERROR COMPONENT
// ==========================================

function HomePageError({ onRetry }: { onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="
        flex min-h-[60vh]
        flex-col items-center
        justify-center gap-4
        bg-[#F5F1EC]
        px-4 text-center
      "
    >
      <div
        className="
          flex h-20 w-20
          items-center justify-center
          rounded-full
          bg-[#800020]/10
        "
      >
        <AlertCircle size={36} className="text-[#800020]" />
      </div>

      <h2
        className="
          font-serif text-2xl
          font-semibold
          text-[#0D0D0D]
        "
      >
        Something Went Wrong
      </h2>

      <p
        className="
          max-w-md text-sm
          leading-relaxed
          text-gray-600
        "
      >
        We could not load the homepage. Please try again.
      </p>

      <button
        type="button"
        onClick={onRetry}
        className="
          inline-flex items-center
          justify-center gap-2
          rounded-md
          bg-[#800020]
          px-6 py-3 text-sm
          font-semibold text-white
          transition-colors
          hover:bg-[#600018]
        "
      >
        <RefreshCw size={17} />
        Try Again
      </button>
    </div>
  );
}

// ==========================================
// MAIN HOMEPAGE COMPONENT
// ==========================================

export function HomePage({
  animated = true,
  refreshInterval = 60000,
  className = "",
}: HomePageProps) {
  const [data, setData] = useState<HomePageData | null>(null);

  const [error, setError] = useState<string | null>(null);

  const [retryCount, setRetryCount] = useState(0);

  // ========================================
  // LOAD CENTRAL CONTENT
  // ========================================

  useEffect(() => {
    let cancelled = false;

    let requestInProgress = false;

    const load = async () => {
      if (requestInProgress) {
        return;
      }

      requestInProgress = true;

      try {
        const result = await loadHomePageData();

        if (cancelled) {
          return;
        }

        setData(result);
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
      }
    };

    void load();

    // ======================================
    // AUTO REFRESH
    // ======================================

    const interval = Number.isFinite(refreshInterval)
      ? Math.max(10000, refreshInterval)
      : 60000;

    const timer = window.setInterval(() => {
      void load();
    }, interval);

    return () => {
      cancelled = true;

      window.clearInterval(timer);
    };
  }, [refreshInterval, retryCount]);

  // ========================================
  // RETRY
  // ========================================

  const handleRetry = () => {
    setError(null);

    setRetryCount((previous) => previous + 1);
  };

  // ========================================
  // INITIAL ERROR
  // ========================================

  if (!data && error) {
    return <HomePageError onRetry={handleRetry} />;
  }

  // ========================================
  // INITIAL LOADING
  // ========================================

  if (!data) {
    return <HomePageLoading />;
  }

  // ========================================
  // FINAL HOMEPAGE
  // ========================================

  return (
    <DynamicHomePage
      heroBanners={data.heroBanners}
      promotionalBanners={data.promotionalBanners}
      categories={data.categories}
      brands={data.brands}
      benefits={data.benefits}
      reviews={[]}
      animated={animated}
      refreshInterval={refreshInterval}
      showLoading
      showError
      className={className}
    />
  );
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default HomePage;
