export function calculateDiscount(
  originalPrice: number,
  price: number
): number {
  if (
    originalPrice <= 0 ||
    price < 0 ||
    price >= originalPrice
  ) {
    return 0;
  }

  return Math.round(
    ((originalPrice - price) / originalPrice) * 100
  );
}