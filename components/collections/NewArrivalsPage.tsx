import CollectionPage from "./CollectionPage";

// ==========================================
// TYPES
// ==========================================

export interface NewArrivalsPageProps {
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

const DEFAULT_COLLECTION_SLUG = "new-arrivals";

const DEFAULT_PAGE_SIZE = 12;

// ==========================================
// NEW ARRIVALS PAGE
// ==========================================

export default function NewArrivalsPage({
  slug = DEFAULT_COLLECTION_SLUG,

  pageSize = DEFAULT_PAGE_SIZE,

  showFilters = true,

  showSorting = true,

  showSearch = true,

  showRelatedCollections = true,

  animated = true,
}: NewArrivalsPageProps) {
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

export { NewArrivalsPage };
