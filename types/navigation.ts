export type NavigationPosition =
  | "header"
  | "mobile"
  | "footer"
  | "bottom";

export type NavigationItemType =
  | "link"
  | "category"
  | "collection"
  | "brands"
  | "category-list"
  | "collection-list";

export interface NavigationItem {
  id: string;

  label: string;
  href?: string;

  type: NavigationItemType;
  position: NavigationPosition;

  icon?: string;

  categoryId?: string;
  collectionId?: string;

  parentId?: string;

  children?: NavigationItem[];

  showMegaMenu?: boolean;
  openInNewTab?: boolean;

  highlight?: boolean;

  isActive: boolean;
  sortOrder: number;

  createdAt?: string;
  updatedAt?: string;
}

export interface FooterGroup {
  id: string;

  title: string;

  links: NavigationItem[];

  isActive: boolean;
  sortOrder: number;
}

export interface Announcement {
  id: string;

  text: string;
  icon?: string;
  href?: string;

  backgroundColor?: string;
  textColor?: string;

  isActive: boolean;
  sortOrder: number;

  startDate?: string;
  endDate?: string;
}