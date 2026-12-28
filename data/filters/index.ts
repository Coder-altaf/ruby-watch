import type { Attribute } from "@/types/attribute";

import { watchFilters } from "./watches.filters";
import { clockFilters } from "./clocks.filters";
import { goggleFilters } from "./goggles.filters";
import { capFilters } from "./caps.filters";
import { beltFilters } from "./belts.filters";
import { walletFilters } from "./wallets.filters";
import { bagFilters } from "./bags.filters";
import { lightFilters } from "./lights.filters";

export {
  watchFilters,
  clockFilters,
  goggleFilters,
  capFilters,
  beltFilters,
  walletFilters,
  bagFilters,
  lightFilters,
};

export const allFilters: Attribute[] = [
  ...watchFilters,
  ...clockFilters,
  ...goggleFilters,
  ...capFilters,
  ...beltFilters,
  ...walletFilters,
  ...bagFilters,
  ...lightFilters,
];

export default allFilters;