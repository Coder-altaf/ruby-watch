"use client";

import { useMemo, useState } from "react";

import { useRouter } from "next/navigation";

import { Clock, X, ArrowUpRight, Trash2, History } from "lucide-react";

import { useAppDispatch, useAppSelector } from "@/store/hooks";

import {
  selectRecentSearches,
  addRecentSearch,
  removeRecentSearch,
  clearRecentSearches,
} from "@/store/slices/searchSlice";

// ==========================================
// RUBY WATCH
// STEP 09.12.07 - RECENT SEARCH HISTORY
// ==========================================

interface RecentSearchesProps {
  title?: string;
  limit?: number;
  showTitle?: boolean;
  showClearAll?: boolean;
  showEmptyState?: boolean;
  variant?: "default" | "compact" | "chips";
  onSearch?: (query: string) => void;
  onNavigate?: () => void;
  className?: string;
}

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function RecentSearches({
  title = "Recent Searches",
  limit = 10,
  showTitle = true,
  showClearAll = true,
  showEmptyState = false,
  variant = "default",
  onSearch,
  onNavigate,
  className = "",
}: RecentSearchesProps) {
  const router = useRouter();

  const dispatch = useAppDispatch();

  const recentSearches = useAppSelector(selectRecentSearches);

  const [confirmClear, setConfirmClear] = useState(false);

  // ========================================
  // PREPARE SEARCH HISTORY
  // ========================================

  const searches = useMemo(() => {
    const safeLimit = Number.isFinite(limit)
      ? Math.max(1, Math.min(10, Math.floor(limit)))
      : 10;

    return [...recentSearches]
      .filter((item) => item.query.trim())
      .sort((a, b) => Date.parse(b.searchedAt) - Date.parse(a.searchedAt))
      .slice(0, safeLimit);
  }, [recentSearches, limit]);

  // ========================================
  // SEARCH AGAIN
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
  // REMOVE INDIVIDUAL SEARCH
  // ========================================

  const handleRemove = (id: string) => {
    dispatch(removeRecentSearch(id));
  };

  // ========================================
  // CLEAR SEARCH HISTORY
  // ========================================

  const handleClearAll = () => {
    dispatch(clearRecentSearches());

    setConfirmClear(false);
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
        <div
          className="
            mx-auto mb-4 flex h-14 w-14
            items-center justify-center
            rounded-full bg-[#F5F1EC]
            text-[#A67C32]
          "
        >
          <History size={26} />
        </div>

        <h3 className="text-sm font-semibold text-[#0D0D0D]">
          No Recent Searches
        </h3>

        <p className="mt-2 text-xs text-[#77716B]">
          Your recent searches will appear here.
        </p>
      </div>
    );
  }

  // ========================================
  // FINAL RENDER
  // ========================================

  return (
    <section
      aria-label="Recent searches"
      className={`
        w-full min-w-0 space-y-4
        ${
          variant === "default"
            ? "rounded-2xl border border-[#DED9D3] bg-white p-5 sm:p-6"
            : ""
        }
        ${className}
      `}
    >
      {/* HEADER */}

      {(showTitle || showClearAll) && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          {showTitle && (
            <div className="flex items-center gap-3">
              <div
                className="
                  flex h-10 w-10 shrink-0
                  items-center justify-center
                  rounded-xl bg-[#F5F1EC]
                  text-[#A67C32]
                "
              >
                <Clock size={20} />
              </div>

              <div>
                <h3 className="text-sm font-semibold text-[#0D0D0D]">
                  {title}
                </h3>

                {variant === "default" && (
                  <p className="mt-1 text-xs text-[#77716B]">
                    Continue where you left off
                  </p>
                )}
              </div>
            </div>
          )}

          {showClearAll && (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="
                inline-flex items-center gap-1.5
                rounded-lg px-2 py-2 text-xs
                font-semibold text-[#800020]
                transition-colors
                hover:bg-[#800020]/5
              "
            >
              <Trash2 size={14} />
              Clear All
            </button>
          )}
        </div>
      )}

      {/* CLEAR HISTORY CONFIRMATION */}

      {confirmClear && (
        <div
          role="group"
          aria-label="Confirm clearing search history"
          className="
            space-y-3 rounded-xl
            border border-[#800020]/20
            bg-[#800020]/5 p-4
          "
        >
          <p className="text-sm font-semibold text-[#800020]">
            Clear your search history?
          </p>

          <p className="text-xs leading-5 text-[#77716B]">
            All your recent searches will be removed. This action cannot be
            undone.
          </p>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setConfirmClear(false)}
              className="
                rounded-lg border border-[#DED9D3]
                bg-white px-4 py-2 text-xs
                font-semibold text-[#77716B]
              "
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleClearAll}
              className="
                rounded-lg bg-[#800020]
                px-4 py-2 text-xs
                font-semibold text-white
                hover:bg-[#650019]
              "
            >
              Clear History
            </button>
          </div>
        </div>
      )}

      {/* CHIP VIEW */}

      {variant === "chips" ? (
        <div className="flex flex-wrap gap-2">
          {searches.map((item) => (
            <div
              key={item.id}
              className="
                inline-flex max-w-full items-center
                gap-1 rounded-full
                border border-[#DED9D3]
                bg-white transition-colors
                hover:border-[#800020]
              "
            >
              <button
                type="button"
                onClick={() => handleSearch(item.query)}
                className="
                  flex min-w-0 items-center gap-2
                  py-2 pl-3 pr-1
                  text-xs font-medium text-[#77716B]
                  hover:text-[#800020]
                "
              >
                <Clock size={13} className="shrink-0 text-[#A67C32]" />

                <span className="truncate">{item.query}</span>
              </button>

              <button
                type="button"
                aria-label={`Remove ${item.query} from history`}
                onClick={() => handleRemove(item.id)}
                className="
                  mr-1 shrink-0 rounded-full
                  p-1.5 text-[#77716B]
                  hover:bg-[#F5F1EC]
                  hover:text-[#800020]
                "
              >
                <X size={13} />
              </button>
            </div>
          ))}
        </div>
      ) : (
        /* DEFAULT AND COMPACT VIEW */

        <div className="space-y-1">
          {searches.map((item) => (
            <div
              key={item.id}
              className="
                group flex min-w-0 items-center
                gap-2 rounded-xl
                transition-colors
                hover:bg-[#F5F1EC]
              "
            >
              <button
                type="button"
                onClick={() => handleSearch(item.query)}
                className={`
                  flex min-w-0 flex-1 items-center
                  gap-3 text-left
                  ${variant === "compact" ? "px-2 py-2" : "px-3 py-3"}
                `}
              >
                <div
                  className="
                    flex h-9 w-9 shrink-0
                    items-center justify-center
                    rounded-lg bg-[#F5F1EC]
                    text-[#A67C32]
                  "
                >
                  <Clock size={16} />
                </div>

                <span
                  className="
                    min-w-0 flex-1 truncate
                    text-sm font-medium
                    text-[#0D0D0D]
                    group-hover:text-[#800020]
                  "
                >
                  {item.query}
                </span>

                <ArrowUpRight size={16} className="shrink-0 text-[#A67C32]" />
              </button>

              <button
                type="button"
                aria-label={`Remove ${item.query} from history`}
                onClick={() => handleRemove(item.id)}
                className="
                  mr-2 shrink-0 rounded-full
                  p-2 text-[#77716B]
                  transition-colors
                  hover:bg-white
                  hover:text-[#800020]
                "
              >
                <X size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
