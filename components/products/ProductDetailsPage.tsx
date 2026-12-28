"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

import {
  ChevronRight,
  Home,
  PackageSearch,
  RefreshCw,
  AlertCircle,
  ArrowLeft,
} from "lucide-react";

import ProductDetails from "./ProductDetails";
import RelatedProducts from "./RelatedProducts";

import {
  getProductBySlug,
  subscribeProducts,
} from "@/services/product.service";

import { useAppDispatch } from "@/store/hooks";

import { addRecentlyViewed } from "@/store/slices/recentlyViewedSlice";

import type { Product } from "@/types/product";

// ==========================================
// RUBY WATCH
// COMPACT PRODUCT DETAILS PAGE
// ==========================================

interface ProductDetailsPageProps {
  slug: string;
}

type ProductPageState =
  | {
      status: "loading";
    }
  | {
      status: "ready";
      product: Product;
    }
  | {
      status: "not-found";
    }
  | {
      status: "error";
      message: string;
    };

// ==========================================
// LOADING SKELETON
// ==========================================

function ProductDetailsLoading() {
  return (
    <div
      role="status"
      aria-label="Loading product details"
      className="
        grid grid-cols-1 gap-5
        motion-safe:animate-pulse
        lg:grid-cols-2 lg:gap-7
      "
    >
      {/* IMAGE SKELETON */}

      <div className="min-w-0 space-y-3">
        <div
          className="
            aspect-square w-full
            max-h-[460px]
            rounded-xl bg-[#DED9D3]
          "
        />

        <div className="flex gap-2 overflow-hidden">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="
                h-14 w-14 shrink-0
                rounded-lg bg-[#DED9D3]
                sm:h-16 sm:w-16
              "
            />
          ))}
        </div>
      </div>

      {/* INFORMATION SKELETON */}

      <div className="min-w-0 space-y-3 py-2">
        <div className="h-3 w-1/4 rounded bg-[#DED9D3]" />

        <div className="h-8 w-4/5 rounded bg-[#DED9D3]" />

        <div className="h-4 w-1/2 rounded bg-[#DED9D3]" />

        <div className="h-8 w-1/3 rounded bg-[#DED9D3]" />

        <div className="h-5 w-1/4 rounded bg-[#DED9D3]" />

        <div className="space-y-2">
          <div className="h-3 w-full rounded bg-[#DED9D3]" />

          <div className="h-3 w-full rounded bg-[#DED9D3]" />

          <div className="h-3 w-3/4 rounded bg-[#DED9D3]" />
        </div>

        <div className="h-20 w-full rounded-lg bg-[#DED9D3]" />

        <div className="h-10 w-32 rounded-lg bg-[#DED9D3]" />

        <div className="grid grid-cols-2 gap-3">
          <div className="h-11 rounded-lg bg-[#DED9D3]" />

          <div className="h-11 rounded-lg bg-[#DED9D3]" />
        </div>

        <div className="h-10 w-full rounded-lg bg-[#DED9D3]" />
      </div>
    </div>
  );
}

// ==========================================
// MAIN PAGE COMPONENT
// ==========================================

export default function ProductDetailsPage({ slug }: ProductDetailsPageProps) {
  const dispatch = useAppDispatch();

  const [state, setState] = useState<ProductPageState>({
    status: "loading",
  });

  const [retryCount, setRetryCount] = useState(0);

  const viewedProductRef = useRef<string | null>(null);

  // ========================================
  // FETCH PRODUCT DATA
  // ========================================

  useEffect(() => {
    let cancelled = false;
    let requestId = 0;

    const loadProduct = async () => {
      const currentRequest = ++requestId;

      try {
        const product = await getProductBySlug(slug);

        if (cancelled || currentRequest !== requestId) {
          return;
        }

        if (!product || !product.isActive) {
          setState({
            status: "not-found",
          });

          return;
        }

        setState({
          status: "ready",
          product,
        });

        // ==================================
        // RECENTLY VIEWED TRACKING
        // ==================================

        if (viewedProductRef.current !== product.id) {
          dispatch(addRecentlyViewed(product));

          viewedProductRef.current = product.id;
        }
      } catch (err) {
        if (cancelled || currentRequest !== requestId) {
          return;
        }

        setState({
          status: "error",

          message:
            err instanceof Error
              ? err.message
              : "Unable to load product details.",
        });
      }
    };

    void loadProduct();

    // Refresh when product data changes.

    const unsubscribe = subscribeProducts(() => {
      void loadProduct();
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [slug, retryCount, dispatch]);

  // ========================================
  // RETRY HANDLER
  // ========================================

  const handleRetry = () => {
    setState({
      status: "loading",
    });

    setRetryCount((previous) => previous + 1);
  };

  // ========================================
  // PRODUCT DATA
  // ========================================

  const product = state.status === "ready" ? state.product : null;

  // ========================================
  // CATEGORY SLUG
  // ========================================

  const categorySlug = product
    ? product.category.trim().toLowerCase().replace(/\s+/g, "-")
    : "";

  // ========================================
  // FINAL RENDER
  // ========================================

  return (
    <main
      className="
        min-h-screen
        bg-[#F5F1EC]
        py-3 sm:py-4 lg:py-5
      "
    >
      <div
        className="
          mx-auto w-full
          max-w-[1200px]
          px-3 sm:px-5 lg:px-6
        "
      >
        {/* ===============================
            BREADCRUMB
        =============================== */}

        <nav
          aria-label="Breadcrumb"
          className="
            mb-4 flex min-w-0 flex-wrap
            items-center gap-1.5
            text-xs text-[#77716B]
            sm:text-[13px]
          "
        >
          <Link
            href="/"
            className="
              inline-flex items-center gap-1
              transition-colors
              hover:text-[#800020]
            "
          >
            <Home size={14} />

            <span>Home</span>
          </Link>

          <ChevronRight size={12} className="shrink-0 text-[#A9A29B]" />

          {product ? (
            <>
              <Link
                href={`/${encodeURIComponent(categorySlug)}`}
                className="
                  capitalize transition-colors
                  hover:text-[#800020]
                "
              >
                {product.category}
              </Link>

              <ChevronRight size={12} className="shrink-0 text-[#A9A29B]" />

              <span
                aria-current="page"
                className="
                  min-w-0 break-words
                  font-medium text-[#800020]
                "
              >
                {product.name}
              </span>
            </>
          ) : (
            <span>Product Details</span>
          )}
        </nav>

        {/* ===============================
            LOADING STATE
        =============================== */}

        {state.status === "loading" && <ProductDetailsLoading />}

        {/* ===============================
            PRODUCT NOT FOUND
        =============================== */}

        {state.status === "not-found" && (
          <div
            className="
              flex min-h-[350px]
              flex-col items-center
              justify-center
              rounded-xl border
              border-[#DED9D3]
              bg-white p-5 text-center
              sm:p-6
            "
          >
            <div
              className="
                mb-4 flex h-16 w-16
                items-center justify-center
                rounded-full bg-[#F5F1EC]
                text-[#A67C32]
              "
            >
              <PackageSearch size={30} />
            </div>

            <h1
              className="
                text-xl font-semibold
                text-[#0D0D0D]
              "
            >
              Product Not Found
            </h1>

            <p
              className="
                mt-2 max-w-sm
                text-sm leading-relaxed
                text-[#77716B]
              "
            >
              This product may have been removed or is currently unavailable.
            </p>

            <Link
              href="/"
              className="
                mt-5 inline-flex
                min-h-11 items-center
                justify-center gap-2
                rounded-lg bg-[#800020]
                px-5 py-2.5 text-sm
                font-semibold text-white
                transition-colors
                hover:bg-[#650019]
              "
            >
              <ArrowLeft size={16} />
              Continue Shopping
            </Link>
          </div>
        )}

        {/* ===============================
            ERROR STATE
        =============================== */}

        {state.status === "error" && (
          <div
            role="alert"
            className="
              flex min-h-[320px]
              flex-col items-center
              justify-center
              rounded-xl border
              border-[#DED9D3]
              bg-white p-5 text-center
              sm:p-6
            "
          >
            <div
              className="
                mb-4 flex h-16 w-16
                items-center justify-center
                rounded-full bg-red-50
              "
            >
              <AlertCircle size={30} className="text-red-600" />
            </div>

            <h2
              className="
                text-xl font-semibold
                text-[#0D0D0D]
              "
            >
              Unable to Load Product
            </h2>

            <p
              className="
                mt-2 max-w-md
                break-words text-sm
                text-[#77716B]
              "
            >
              {state.message}
            </p>

            <button
              type="button"
              onClick={handleRetry}
              className="
                mt-5 inline-flex
                min-h-11 items-center
                justify-center gap-2
                rounded-lg bg-[#800020]
                px-5 py-2.5 text-sm
                font-semibold text-white
                transition-colors
                hover:bg-[#650019]
              "
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        )}

        {/* ===============================
            PRODUCT DETAILS
        =============================== */}

        {product && (
          <>
            <ProductDetails key={product.id} product={product} />

            {/* ===========================
                RELATED PRODUCTS
            =========================== */}

            <RelatedProducts
              key={`related-${product.id}`}
              product={product}
              limit={8}
              title="You May Also Like"
              description="Discover more products selected for your style."
              sameCategoryOnly={true}
              showViewAll={true}
              animated={true}
              className="
                mt-8 border-t
                border-[#DED9D3]
              "
            />
          </>
        )}
      </div>
    </main>
  );
}
