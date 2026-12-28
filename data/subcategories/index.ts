import type { Subcategory } from "@/types/subcategory";

import { watchSubcategories } from "./watches";
import { clockSubcategories } from "./clocks";
import { goggleSubcategories } from "./goggles";
import { capSubcategories } from "./caps";
import { beltSubcategories } from "./belts";
import { walletSubcategories } from "./wallets";
import { bagSubcategories } from "./bags";
import { lightSubcategories } from "./lights";

export {
  watchSubcategories,
  clockSubcategories,
  goggleSubcategories,
  capSubcategories,
  beltSubcategories,
  walletSubcategories,
  bagSubcategories,
  lightSubcategories,
};

export const allSubcategories: Subcategory[] = [
  ...watchSubcategories,
  ...clockSubcategories,
  ...goggleSubcategories,
  ...capSubcategories,
  ...beltSubcategories,
  ...walletSubcategories,
  ...bagSubcategories,
  ...lightSubcategories,
];

export default allSubcategories;