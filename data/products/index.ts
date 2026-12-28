import type { Product } from "@/types/product";

import { watchProducts } from "./watches";
import { clockProducts } from "./clocks";
import { goggleProducts } from "./goggles";
import { capProducts } from "./caps";
import { beltProducts } from "./belts";
import { walletProducts } from "./wallets";
import { bagProducts } from "./bags";
import { lightProducts } from "./lights";

export {
  watchProducts,
  clockProducts,
  goggleProducts,
  capProducts,
  beltProducts,
  walletProducts,
  bagProducts,
  lightProducts,
};

export const allProducts: Product[] = [
  ...watchProducts,
  ...clockProducts,
  ...goggleProducts,
  ...capProducts,
  ...beltProducts,
  ...walletProducts,
  ...bagProducts,
  ...lightProducts,
];

export const products = allProducts;

export default allProducts;