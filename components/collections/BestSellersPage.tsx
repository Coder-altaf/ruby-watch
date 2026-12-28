import CollectionPage from "./CollectionPage";

// ==========================================
// TYPES
// ==========================================

export interface BestSellersPageProps {
  slug?: string;

  pageSize?: number;

  showFilters?: boolean;

  showSorting?: boolean;

  showSearch?: boolean;

  showRelatedCollections?: boolean;

  animated?: boolean;
}

// ==========================================
// DEFAULT CONFIGURATION
// ==========================================

const DEFAULT_COLLECTION_SLUG = "best-sellers";

const DEFAULT_PAGE_SIZE = 12;

// ==========================================
// BEST SELLERS PAGE
// ==========================================

export default function BestSellersPage({
  slug = DEFAULT_COLLECTION_SLUG,

  pageSize = DEFAULT_PAGE_SIZE,

  showFilters = true,

  showSorting = true,

  showSearch = true,

  showRelatedCollections = true,

  animated = true,
}: BestSellersPageProps) {
  return (
    <CollectionPage
      slug={slug}
      pageSize={pageSize}
      showFilters={showFilters}
      showSorting={showSorting}
      showSearch={showSearch}
      showRelatedCollections={showRelatedCollections}
      animated={animated}
    />
  );
}

export { BestSellersPage };