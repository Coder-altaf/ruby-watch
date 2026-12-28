"use client";

import { useMemo } from "react";

import { useRouter } from "next/navigation";

import {
  TrendingUp,
  Search,
  ArrowUpRight,
  Flame,
  Sparkles,
} from "lucide-react";

import { useAppDispatch, useAppSelector } from "@/store/hooks";

import {
  selectPopularSearches,
  addRecentSearch,
} from "@/store/slices/searchSlice";

// ==========================================
// RUBY WATCH
// STEP 09.12.08 - POPULAR SEARCHES
// ==========================================

interface PopularSearchesProps {
  title?: string;
  description?: string;
  limit?: number;
  keywords?: string[];
  showTitle?: boolean;
  showDescription?: boolean;
  showIcon?: boolean;
  showEmptyState?: boolean;
  variant?: "default" | "compact" | "chips";
  onSearch?: (query: string) => void;
  onNavigate?: () => void;
  className?: string;
}

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function PopularSearches({
  title = "Popular Searches",
  description = "Discover what everyone is searching for",
  limit = 10,
  keywords,
  showTitle = true,
  showDescription = true,
  showIcon = true,
  showEmptyState = false,
  variant = "default",
  onSearch,
  onNavigate,
  className = "",
}: PopularSearchesProps) {
  const router = useRouter();

  const dispatch = useAppDispatch();

  const popularSearches = useAppSelector(selectPopularSearches);

  // ========================================
  // PREPARE POPULAR KEYWORDS
  // ========================================

  const searches = useMemo(() => {
    const source = keywords ?? popularSearches;

    const uniqueKeywords = new Map<string, string>();

    for (const keyword of source) {
      const cleanKeyword = keyword.trim();

      if (!cleanKeyword) continue;

      const normalizedKeyword = cleanKeyword.toLowerCase();

      if (!uniqueKeywords.has(normalizedKeyword)) {
        uniqueKeywords.set(normalizedKeyword, cleanKeyword);
      }
    }

    const safeLimit = Number.isFinite(limit)
      ? Math.max(1, Math.min(30, Math.floor(limit)))
      : 10;

    return Array.from(uniqueKeywords.values()).slice(0, safeLimit);
  }, [keywords, popularSearches, limit]);

  // ========================================
  // SEARCH HANDLER
  // ========================================

  const handleSearch = (query: string) => {
    const cleanQuery = query.trim();

    if (!cleanQuery) return;

    dispatch(addRecentSearch(cleanQuery));

    if (onSearch) {
      onSearch(cleanQuery);
    } else {
      router.push(`/search?q=${encodeURIComponent(cleanQuery)}`);
    }

    onNavigate?.();
  };

  // ========================================
  // EMPTY STATE
  // ========================================

  if (!searches.length) {
    if (!showEmptyState) return null;

    return (
      <div
        className={`
          rounded-2xl border border-[#DED9D3]
          bg-white p-6 text-center
          ${className}
        `}
      >
        <TrendingUp size={28} className="mx-auto mb-3 text-[#A67C32]" />

        <h3 className="text-sm font-semibold text-[#0D0D0D]">
          No Popular Searches
        </h3>

        <p className="mt-2 text-xs text-[#77716B]">
          Popular search suggestions will appear here.
        </p>
      </div>
    );
  }

  // ========================================
  // FINAL RENDER
  // ========================================

  return (
    <section
      aria-label="Popular searches"
      className={`
        w-full min-w-0 space-y-5
        ${
          variant === "default"
            ? "rounded-2xl border border-[#DED9D3] bg-white p-5 sm:p-6"
            : ""
        }
        ${className}
      `}
    >
      {/* HEADER */}

      {showTitle && (
        <div className="flex items-center gap-3">
          {showIcon && (
            <div
              className="
                flex h-11 w-11 shrink-0
                items-center justify-center
                rounded-xl bg-[#F5F1EC]
                text-[#A67C32]
              "
            >
              <TrendingUp size={22} />
            </div>
          )}

          <div className="min-w-0">
            <h3
              className="
                text-sm font-semibold
                text-[#0D0D0D] sm:text-base
              "
            >
              {title}
            </h3>

            {showDescription && (
              <p
                className="
                  mt-1 text-xs leading-5
                  text-[#77716B]
                "
              >
                {description}
              </p>
            )}
          </div>
        </div>
      )}

      {/* CHIPS VIEW */}

      {variant === "chips" ? (
        <div className="flex flex-wrap gap-2.5">
          {searches.map((keyword, index) => (
            <button
              key={keyword}
              type="button"
              onClick={() => handleSearch(keyword)}
              className="
                group inline-flex max-w-full
                items-center gap-2
                rounded-full border
                border-[#DED9D3] bg-white
                px-4 py-2.5 text-xs
                font-medium text-[#77716B]
                transition-all duration-200
                hover:border-[#800020]
                hover:bg-[#800020]
                hover:text-white
              "
            >
              {showIcon &&
                (index < 3 ? (
                  <Flame
                    size={14}
                    className="
                      shrink-0 text-[#A67C32]
                      group-hover:text-[#D4A64E]
                    "
                  />
                ) : (
                  <Search
                    size={14}
                    className="
                      shrink-0 text-[#A67C32]
                      group-hover:text-white
                    "
                  />
                ))}

              <span className="truncate">{keyword}</span>

              <ArrowUpRight size={13} className="shrink-0 opacity-60" />
            </button>
          ))}
        </div>
      ) : (
        /* DEFAULT AND COMPACT VIEW */

        <div
          className={
            variant === "default"
              ? "grid grid-cols-1 gap-3 sm:grid-cols-2"
              : "space-y-1"
          }
        >
          {searches.map((keyword, index) => (
            <button
              key={keyword}
              type="button"
              onClick={() => handleSearch(keyword)}
              className={`
                group flex w-full min-w-0
                items-center gap-3 rounded-xl
                text-left transition-all duration-200

                ${
                  variant === "default"
                    ? "border border-[#DED9D3] bg-white p-3 hover:border-[#800020] hover:bg-[#F5F1EC]"
                    : "px-2 py-2.5 hover:bg-[#F5F1EC]"
                }
              `}
            >
              {showIcon && (
                <div
                  className="
                    flex h-10 w-10 shrink-0
                    items-center justify-center
                    rounded-lg bg-[#F5F1EC]
                    text-[#A67C32]
                  "
                >
                  {index < 3 ? <Flame size={19} /> : <TrendingUp size={18} />}
                </div>
              )}

              <div className="min-w-0 flex-1">
                <p
                  className="
                    truncate text-sm font-medium
                    text-[#0D0D0D]
                    group-hover:text-[#800020]
                  "
                >
                  {keyword}
                </p>

                {variant === "default" && (
                  <p
                    className="
                      mt-1 flex items-center
                      gap-1 text-[10px]
                      text-[#77716B]
                    "
                  >
                    {index < 3 ? (
                      <>
                        <Sparkles size={11} className="text-[#A67C32]" />
                        Suggested Search
                      </>
                    ) : (
                      "Popular Search"
                    )}
                  </p>
                )}
              </div>

              <ArrowUpRight
                size={16}
                className="
                  shrink-0 text-[#A67C32]
                  transition-transform
                  group-hover:-translate-y-0.5
                  group-hover:translate-x-0.5
                "
              />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
