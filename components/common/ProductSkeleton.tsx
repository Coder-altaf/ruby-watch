"use client";

import Skeleton, {
  TextSkeleton,
  ImageSkeleton,
  ButtonSkeleton,
  type SkeletonAnimation,
  type SkeletonColor,
} from "@/components/common/Skeleton";

// ==========================================
// PRODUCT SKELETON TYPES
// ==========================================

export type ProductSkeletonVariant =
  | "card"
  | "grid"
  | "list"
  | "details"
  | "carousel"
  | "related";

export type ProductSkeletonColumns = 1 | 2 | 3 | 4 | 5 | 6;

interface BaseSkeletonProps {
  animation?: SkeletonAnimation;

  color?: SkeletonColor;

  className?: string;
}

export interface ProductCardSkeletonProps extends BaseSkeletonProps {
  showBadge?: boolean;

  showWishlist?: boolean;

  showBrand?: boolean;

  showRating?: boolean;

  showButton?: boolean;

  imageAspectRatio?: string | number;
}

export interface ProductGridSkeletonProps extends ProductCardSkeletonProps {
  count?: number;

  columns?: ProductSkeletonColumns;
}

export interface ProductListSkeletonProps extends BaseSkeletonProps {
  count?: number;

  showButton?: boolean;
}

export interface ProductDetailsSkeletonProps extends BaseSkeletonProps {
  showThumbnails?: boolean;

  showVariants?: boolean;

  showRelatedProducts?: boolean;

  thumbnailCount?: number;
}

export interface ProductCarouselSkeletonProps extends ProductCardSkeletonProps {
  count?: number;

  showHeading?: boolean;
}

export interface ProductSkeletonProps extends ProductGridSkeletonProps {
  variant?: ProductSkeletonVariant;

  showHeading?: boolean;

  showThumbnails?: boolean;

  showVariants?: boolean;

  showRelatedProducts?: boolean;

  thumbnailCount?: number;
}

// ==========================================
// RESPONSIVE GRID CONFIGURATION
// ==========================================

const gridStyles: Record<ProductSkeletonColumns, string> = {
  1: "grid-cols-1",

  2: "grid-cols-2",

  3: "grid-cols-2 md:grid-cols-3",

  4: "grid-cols-2 md:grid-cols-3 xl:grid-cols-4",

  5: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5",

  6: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6",
};

// ==========================================
// HELPER FUNCTIONS
// ==========================================

function normalizeCount(count: number, fallback = 4, maximum = 48): number {
  if (!Number.isFinite(count)) {
    return fallback;
  }

  return Math.min(maximum, Math.max(0, Math.floor(count)));
}

function getCardStyles(color: SkeletonColor): string {
  return color === "dark"
    ? "border-white/10 bg-[#0D0D0D]"
    : "border-[#DED9D3] bg-white";
}

// ==========================================
// PRODUCT CARD SKELETON
// ==========================================

export function ProductCardSkeleton({
  animation = "shimmer",

  color = "default",

  showBadge = true,

  showWishlist = true,

  showBrand = true,

  showRating = true,

  showButton = true,

  imageAspectRatio = "1 / 1",

  className = "",
}: ProductCardSkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={[
        "flex h-full w-full min-w-0",
        "flex-col overflow-hidden",
        "rounded-lg border",

        getCardStyles(color),

        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* ================================
          PRODUCT IMAGE
      ================================ */}

      <div className="relative">
        <ImageSkeleton
          aspectRatio={imageAspectRatio}
          animation={animation}
          color={color}
          className="!rounded-none"
        />

        {/* Discount badge */}

        {showBadge && (
          <div className="absolute left-3 top-3">
            <Skeleton
              width={48}
              height={20}
              animation="none"
              color="light"
              className="!rounded-sm"
            />
          </div>
        )}

        {/* Wishlist icon */}

        {showWishlist && (
          <div className="absolute right-3 top-3">
            <Skeleton
              variant="circular"
              width={32}
              height={32}
              animation="none"
              color="light"
            />
          </div>
        )}
      </div>

      {/* ================================
          PRODUCT INFORMATION
      ================================ */}

      <div
        className="
          flex flex-1 flex-col
          gap-3 p-3 sm:p-4
        "
      >
        {/* Brand name */}

        {showBrand && (
          <Skeleton
            variant="text"
            width="40%"
            height={10}
            animation={animation}
            color={color}
          />
        )}

        {/* Product title */}

        <div className="space-y-2">
          <Skeleton
            variant="text"
            width="100%"
            height={14}
            animation={animation}
            color={color}
          />

          <Skeleton
            variant="text"
            width="72%"
            height={12}
            animation={animation}
            color={color}
          />
        </div>

        {/* Rating */}

        {showRating && (
          <div className="flex items-center gap-1">
            {Array.from({
              length: 5,
            }).map((_, index) => (
              <Skeleton
                key={index}
                width={11}
                height={11}
                variant="rounded"
                animation={animation}
                color={color}
                className="!rounded-sm"
              />
            ))}

            <Skeleton
              variant="text"
              width={24}
              height={10}
              animation={animation}
              color={color}
              className="ml-1"
            />
          </div>
        )}

        {/* Product price */}

        <div className="flex flex-wrap items-center gap-2">
          <Skeleton
            variant="text"
            width="42%"
            height={18}
            animation={animation}
            color={color}
          />

          <Skeleton
            variant="text"
            width="25%"
            height={12}
            animation={animation}
            color={color}
          />
        </div>

        {/* Add to cart button */}

        {showButton && (
          <div className="mt-auto pt-1">
            <ButtonSkeleton height={40} animation={animation} color={color} />
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================================
// PRODUCT GRID SKELETON
// ==========================================

export function ProductGridSkeleton({
  count = 8,

  columns = 4,

  className = "",

  ...cardProps
}: ProductGridSkeletonProps) {
  const totalProducts = normalizeCount(count, 8);

  return (
    <div
      role="status"
      aria-label="Loading products"
      className={["grid w-full gap-3 sm:gap-5", gridStyles[columns], className]
        .filter(Boolean)
        .join(" ")}
    >
      {Array.from({
        length: totalProducts,
      }).map((_, index) => (
        <ProductCardSkeleton key={index} {...cardProps} />
      ))}
    </div>
  );
}

// ==========================================
// PRODUCT LIST ITEM SKELETON
// ==========================================

export function ProductListItemSkeleton({
  animation = "shimmer",

  color = "default",

  showButton = true,

  className = "",
}: BaseSkeletonProps & {
  showButton?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className={[
        "flex w-full items-start",
        "gap-3 rounded-lg border",
        "p-3 sm:gap-5 sm:p-4",

        getCardStyles(color),

        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* Product image */}

      <div
        className="
          w-24 shrink-0
          sm:w-36 md:w-44
        "
      >
        <ImageSkeleton
          aspectRatio="1 / 1"
          animation={animation}
          color={color}
        />
      </div>

      {/* Product information */}

      <div className="min-w-0 flex-1 space-y-3">
        <Skeleton
          variant="text"
          width="35%"
          height={10}
          animation={animation}
          color={color}
        />

        <Skeleton
          variant="text"
          width="85%"
          height={16}
          animation={animation}
          color={color}
        />

        <Skeleton
          variant="text"
          width="65%"
          height={12}
          animation={animation}
          color={color}
        />

        <div className="hidden sm:block">
          <TextSkeleton
            lines={2}
            lineHeight={10}
            lastLineWidth="75%"
            animation={animation}
            color={color}
          />
        </div>

        {/* Rating */}

        <div className="flex items-center gap-1">
          {Array.from({
            length: 5,
          }).map((_, index) => (
            <Skeleton
              key={index}
              width={12}
              height={12}
              animation={animation}
              color={color}
              className="!rounded-sm"
            />
          ))}
        </div>

        {/* Price */}

        <div className="flex items-center gap-3">
          <Skeleton
            variant="text"
            width={75}
            height={18}
            animation={animation}
            color={color}
          />

          <Skeleton
            variant="text"
            width={45}
            height={12}
            animation={animation}
            color={color}
          />
        </div>

        {/* Action button */}

        {showButton && (
          <ButtonSkeleton
            width="100%"
            height={36}
            animation={animation}
            color={color}
            className="max-w-[180px]"
          />
        )}
      </div>
    </div>
  );
}

// ==========================================
// PRODUCT LIST SKELETON
// ==========================================

export function ProductListSkeleton({
  count = 4,

  animation = "shimmer",

  color = "default",

  showButton = true,

  className = "",
}: ProductListSkeletonProps) {
  const totalProducts = normalizeCount(count);

  return (
    <div
      role="status"
      aria-label="Loading product list"
      className={["w-full space-y-4", className].filter(Boolean).join(" ")}
    >
      {Array.from({
        length: totalProducts,
      }).map((_, index) => (
        <ProductListItemSkeleton
          key={index}
          animation={animation}
          color={color}
          showButton={showButton}
        />
      ))}
    </div>
  );
}

// ==========================================
// PRODUCT CAROUSEL SKELETON
// ==========================================

export function ProductCarouselSkeleton({
  count = 6,

  showHeading = true,

  animation = "shimmer",

  color = "default",

  className = "",

  ...cardProps
}: ProductCarouselSkeletonProps) {
  const totalProducts = normalizeCount(count, 6, 24);

  return (
    <section
      role="status"
      aria-label="Loading product collection"
      className={["w-full min-w-0", className].filter(Boolean).join(" ")}
    >
      {/* Section heading */}

      {showHeading && (
        <div className="mb-5 flex items-center justify-between gap-4">
          <Skeleton
            variant="text"
            width="40%"
            height={24}
            animation={animation}
            color={color}
            className="max-w-[240px]"
          />

          <Skeleton
            variant="text"
            width={65}
            height={14}
            animation={animation}
            color={color}
          />
        </div>
      )}

      {/* Carousel items */}

      <div
        className="
          flex w-full gap-3
          overflow-hidden
          sm:gap-5
        "
      >
        {Array.from({
          length: totalProducts,
        }).map((_, index) => (
          <div
            key={index}
            className="
              w-[calc((100%-0.75rem)/2)]
              shrink-0
              sm:w-[calc((100%-2.5rem)/3)]
              lg:w-[calc((100%-3.75rem)/4)]
              xl:w-[calc((100%-5rem)/5)]
            "
          >
            <ProductCardSkeleton
              {...cardProps}
              animation={animation}
              color={color}
            />
          </div>
        ))}
      </div>
    </section>
  );
}

// ==========================================
// RELATED PRODUCTS SKELETON
// ==========================================

export function RelatedProductsSkeleton({
  count = 4,

  columns = 4,

  animation = "shimmer",

  color = "default",

  className = "",

  ...cardProps
}: ProductGridSkeletonProps) {
  return (
    <section
      className={["w-full space-y-5", className].filter(Boolean).join(" ")}
    >
      {/* Section title */}

      <div aria-hidden="true" className="flex flex-col items-center gap-3">
        <Skeleton
          variant="text"
          width="60%"
          height={26}
          animation={animation}
          color={color}
          className="max-w-[280px]"
        />

        <Skeleton
          variant="text"
          width="75%"
          height={12}
          animation={animation}
          color={color}
          className="max-w-[350px]"
        />
      </div>

      <ProductGridSkeleton
        {...cardProps}
        count={count}
        columns={columns}
        animation={animation}
        color={color}
      />
    </section>
  );
}

// ==========================================
// PRODUCT DETAILS SKELETON
// ==========================================

export function ProductDetailsSkeleton({
  animation = "shimmer",

  color = "default",

  showThumbnails = true,

  showVariants = true,

  showRelatedProducts = true,

  thumbnailCount = 4,

  className = "",
}: ProductDetailsSkeletonProps) {
  const totalThumbnails = normalizeCount(thumbnailCount, 4, 8);

  return (
    <div
      role="status"
      aria-label="Loading product details"
      className={[
        "mx-auto w-full max-w-7xl",
        "space-y-8 px-4 py-6",
        "sm:px-6 lg:px-8",

        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* ================================
          BREADCRUMB
      ================================ */}

      <div className="flex items-center gap-3">
        <Skeleton
          variant="text"
          width={45}
          height={12}
          animation={animation}
          color={color}
        />

        <Skeleton
          variant="text"
          width={70}
          height={12}
          animation={animation}
          color={color}
        />

        <Skeleton
          variant="text"
          width={110}
          height={12}
          animation={animation}
          color={color}
        />
      </div>

      {/* ================================
          PRODUCT MAIN SECTION
      ================================ */}

      <div
        className="
          grid grid-cols-1 gap-8
          lg:grid-cols-2 lg:gap-12
        "
      >
        {/* Product gallery */}

        <div className="min-w-0 space-y-4">
          <ImageSkeleton
            aspectRatio="1 / 1"
            animation={animation}
            color={color}
          />

          {showThumbnails && (
            <div className="flex gap-3 overflow-hidden">
              {Array.from({
                length: totalThumbnails,
              }).map((_, index) => (
                <div key={index} className="w-16 shrink-0 sm:w-20">
                  <ImageSkeleton
                    aspectRatio="1 / 1"
                    animation={animation}
                    color={color}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Product details */}

        <div className="min-w-0 space-y-5">
          {/* Brand */}

          <Skeleton
            variant="text"
            width="30%"
            height={14}
            animation={animation}
            color={color}
          />

          {/* Product title */}

          <Skeleton
            variant="text"
            width="95%"
            height={30}
            animation={animation}
            color={color}
          />

          <Skeleton
            variant="text"
            width="70%"
            height={24}
            animation={animation}
            color={color}
          />

          {/* Rating */}

          <div className="flex items-center gap-2">
            {Array.from({
              length: 5,
            }).map((_, index) => (
              <Skeleton
                key={index}
                width={17}
                height={17}
                animation={animation}
                color={color}
                className="!rounded-sm"
              />
            ))}

            <Skeleton
              variant="text"
              width={75}
              height={12}
              animation={animation}
              color={color}
            />
          </div>

          {/* Product price */}

          <div className="flex flex-wrap items-center gap-4">
            <Skeleton
              variant="text"
              width={120}
              height={30}
              animation={animation}
              color={color}
            />

            <Skeleton
              variant="text"
              width={75}
              height={18}
              animation={animation}
              color={color}
            />

            <Skeleton
              width={55}
              height={24}
              animation={animation}
              color={color}
            />
          </div>

          {/* Stock status */}

          <Skeleton
            width={90}
            height={22}
            animation={animation}
            color={color}
            className="!rounded-full"
          />

          {/* Product description */}

          <TextSkeleton
            lines={4}
            lineHeight={12}
            lastLineWidth="65%"
            animation={animation}
            color={color}
          />

          {/* Product variants */}

          {showVariants && (
            <div className="space-y-4">
              <Skeleton
                variant="text"
                width={90}
                height={14}
                animation={animation}
                color={color}
              />

              <div className="flex gap-3">
                {Array.from({
                  length: 4,
                }).map((_, index) => (
                  <Skeleton
                    key={index}
                    variant="circular"
                    width={32}
                    height={32}
                    animation={animation}
                    color={color}
                  />
                ))}
              </div>

              <div className="flex gap-3">
                {Array.from({
                  length: 3,
                }).map((_, index) => (
                  <Skeleton
                    key={index}
                    width={55}
                    height={36}
                    animation={animation}
                    color={color}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Quantity selector */}

          <Skeleton
            width={120}
            height={44}
            animation={animation}
            color={color}
          />

          {/* Add to cart and wishlist */}

          <div className="flex gap-3">
            <div className="min-w-0 flex-1">
              <ButtonSkeleton height={48} animation={animation} color={color} />
            </div>

            <Skeleton
              width={48}
              height={48}
              animation={animation}
              color={color}
              className="shrink-0"
            />
          </div>

          {/* Buy now button */}

          <ButtonSkeleton height={48} animation={animation} color={color} />

          {/* Delivery information */}

          <div
            className={[
              "space-y-4 rounded-lg border p-4",

              color === "dark" ? "border-white/10" : "border-[#DED9D3]",
            ].join(" ")}
          >
            {Array.from({
              length: 3,
            }).map((_, index) => (
              <div key={index} className="flex items-center gap-3">
                <Skeleton
                  variant="circular"
                  width={30}
                  height={30}
                  animation={animation}
                  color={color}
                />

                <div className="flex-1 space-y-2">
                  <Skeleton
                    variant="text"
                    width="60%"
                    height={12}
                    animation={animation}
                    color={color}
                  />

                  <Skeleton
                    variant="text"
                    width="85%"
                    height={10}
                    animation={animation}
                    color={color}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ================================
          PRODUCT DESCRIPTION TABS
      ================================ */}

      <div className="space-y-5">
        <div className="flex gap-5 overflow-hidden">
          {Array.from({
            length: 3,
          }).map((_, index) => (
            <Skeleton
              key={index}
              variant="text"
              width={100}
              height={18}
              animation={animation}
              color={color}
              className="shrink-0"
            />
          ))}
        </div>

        <TextSkeleton
          lines={5}
          lineHeight={12}
          lastLineWidth="70%"
          animation={animation}
          color={color}
        />
      </div>

      {/* ================================
          RELATED PRODUCTS
      ================================ */}

      {showRelatedProducts && (
        <div className="pt-6">
          <RelatedProductsSkeleton
            count={4}
            columns={4}
            animation={animation}
            color={color}
          />
        </div>
      )}
    </div>
  );
}

// ==========================================
// MAIN PRODUCT SKELETON COMPONENT
// ==========================================

export function ProductSkeleton({
  variant = "card",

  count,

  columns = 4,

  showHeading = true,

  showThumbnails = true,

  showVariants = true,

  showRelatedProducts = true,

  thumbnailCount = 4,

  ...props
}: ProductSkeletonProps) {
  switch (variant) {
    case "grid":
      return (
        <ProductGridSkeleton {...props} count={count ?? 8} columns={columns} />
      );

    case "list":
      return (
        <ProductListSkeleton
          animation={props.animation}
          color={props.color}
          className={props.className}
          showButton={props.showButton}
          count={count ?? 4}
        />
      );

    case "details":
      return (
        <ProductDetailsSkeleton
          animation={props.animation}
          color={props.color}
          className={props.className}
          showThumbnails={showThumbnails}
          showVariants={showVariants}
          showRelatedProducts={showRelatedProducts}
          thumbnailCount={thumbnailCount}
        />
      );

    case "carousel":
      return (
        <ProductCarouselSkeleton
          {...props}
          count={count ?? 6}
          showHeading={showHeading}
        />
      );

    case "related":
      return (
        <RelatedProductsSkeleton
          {...props}
          count={count ?? 4}
          columns={columns}
        />
      );

    case "card":
    default:
      return <ProductCardSkeleton {...props} />;
  }
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default ProductSkeleton;
