export const categories = ['All', 'Bakery', 'Restaurant', 'Café', 'Grocery'];

export function getDiscount(deal) {
  return Math.round((1 - deal.price / deal.originalPrice) * 100);
}
