import type { Announcement } from "@/types/navigation";

export const announcements: Announcement[] = [
  {
    id: "announcement-001",

    text: "Free Shipping Above ₹999",
    icon: "Truck",
    href: "/shipping-policy",

    backgroundColor: "#800020",
    textColor: "#FFFFFF",

    isActive: true,
    sortOrder: 1,
  },
  {
    id: "announcement-002",

    text: "Genuine Products",
    icon: "BadgeCheck",

    backgroundColor: "#800020",
    textColor: "#FFFFFF",

    isActive: true,
    sortOrder: 2,
  },
  {
    id: "announcement-003",

    text: "Easy Returns on Eligible Products",
    icon: "RotateCcw",
    href: "/return-policy",

    backgroundColor: "#800020",
    textColor: "#FFFFFF",

    isActive: true,
    sortOrder: 3,
  },
  {
    id: "announcement-004",

    text: "Need Help? Contact Us",
    icon: "Headphones",
    href: "/contact",

    backgroundColor: "#800020",
    textColor: "#FFFFFF",

    isActive: true,
    sortOrder: 4,
  },
];

export default announcements;