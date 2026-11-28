// default photo for each type of business
const defaultImages = {
  Bakery: require('../../assets/images/bread-bag.jpg'),
  Restaurant: require('../../assets/images/spice-bag.jpg'),
  Café: require('../../assets/images/bowl-bag.jpg'),
  Grocery: require('../../assets/images/bakery-bag.jpg'),
};

// use the partner's own photo if they added one
export function getDealImage(deal) {
  if (deal.photo) {
    return { uri: deal.photo };
  }
  return defaultImages[deal.category] || defaultImages.Bakery;
}
