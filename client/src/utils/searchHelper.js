import React from 'react';

/**
 * Escapes regex special characters.
 */
function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Highlights search matches cleanly in text.
 * Returns an array of strings and React <mark> elements.
 */
export const highlightMatch = (text, query) => {
  if (!query || typeof text !== 'string') return text;
  const q = query.trim().toLowerCase();
  if (!q) return text;

  const regex = new RegExp(`(${escapeRegExp(q)})`, 'gi');
  return text.split(regex).map((part, i) =>
    part.toLowerCase() === q ? React.createElement('mark', { key: i }, part) : part
  );
};

/**
 * Helper: checks if a restaurant is vegetarian based on its cuisine array.
 * Since Restaurant model has no `isVegetarian` field, we derive it from cuisines.
 */
const isRestaurantVeg = (restaurant) => {
  const cuisines = Array.isArray(restaurant.cuisine)
    ? restaurant.cuisine.map(c => String(c).toLowerCase())
    : [String(restaurant.cuisine || '').toLowerCase()];

  const vegKeywords = ['veg', 'vegetarian', 'pure veg', 'south indian', 'jain'];
  return cuisines.some(c => vegKeywords.some(kw => c.includes(kw)));
};

/**
 * Professional, reusable search engine for Food Items & Restaurants.
 * Works with actual DB schema (FoodItem has isVegetarian, Restaurant does NOT).
 */
export const performSearch = (query, popularItems = [], restaurants = []) => {
  const q = query.trim().toLowerCase();
  if (!q) return { items: [], restaurants: [] };

  // --- Smart Query Intent Detection ---
  const isVegQuery = /\b(veg|vegetarian|pure veg)\b/.test(q) && !/\b(non[\s-]?veg)\b/.test(q);
  const isNonVegQuery = /\b(non[\s-]?veg|chicken|mutton|fish|meat|egg|prawns|crab)\b/.test(q);

  // Strip the filter keywords from the query to get the actual search text
  let searchText = q
    .replace(/\b(veg|vegetarian|pure veg|non[\s-]?veg)\b/g, '')
    .trim();

  // --- Filter Food Items ---
  const matchedItems = popularItems.filter(item => {
    const name = item.name?.toLowerCase() || '';
    const category = item.category?.toLowerCase() || '';
    const description = item.description?.toLowerCase() || '';

    // Diet filter (FoodItem HAS isVegetarian field)
    if (isVegQuery && !item.isVegetarian) return false;
    if (isNonVegQuery && item.isVegetarian) return false;

    // If only a diet keyword was typed (no extra text), return all matching diet items
    if (!searchText) return true;

    // Text match on remaining search text
    return name.includes(searchText) || category.includes(searchText) || description.includes(searchText);
  });

  // --- Filter Restaurants ---
  const matchedRestaurants = restaurants.filter(restaurant => {
    const name = restaurant.name?.toLowerCase() || '';
    const address = restaurant.address?.toLowerCase() || '';
    const description = restaurant.description?.toLowerCase() || '';
    const cuisines = Array.isArray(restaurant.cuisine)
      ? restaurant.cuisine.map(c => String(c).toLowerCase())
      : [String(restaurant.cuisine || '').toLowerCase()];

    // Diet filter (Restaurant does NOT have isVegetarian — derive from cuisine array)
    if (isVegQuery && !isRestaurantVeg(restaurant)) return false;
    if (isNonVegQuery && isRestaurantVeg(restaurant)) return false;

    // If only a diet keyword was typed, return all matching diet restaurants
    if (!searchText) return true;

    // Text match on remaining search text
    const nameMatch = name.includes(searchText);
    const addressMatch = address.includes(searchText);
    const descMatch = description.includes(searchText);
    const cuisineMatch = cuisines.some(c => c.includes(searchText));

    return nameMatch || addressMatch || descMatch || cuisineMatch;
  });

  return {
    items: matchedItems.slice(0, 50),
    restaurants: matchedRestaurants.slice(0, 50)
  };
};

/**
 * Generates search suggestions for search inputs.
 */
export const getSuggestions = (query, items = [], restaurants = []) => {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const commonTags = [
    'veg', 'vegetarian', 'non-veg', 'south indian', 'north indian',
    'chinese', 'biryani', 'desserts', 'pizza', 'burger'
  ];

  const itemNames = items
    .filter(i => i.name?.toLowerCase().includes(q))
    .map(i => i.name);
  const itemCategories = [
    ...new Set(
      items.filter(i => i.category?.toLowerCase().includes(q)).map(i => i.category)
    )
  ];
  const restaurantNames = restaurants
    .filter(r => r.name?.toLowerCase().includes(q))
    .map(r => r.name);
  const matchedTags = commonTags.filter(tag => tag.includes(q));

  const allSuggestions = [
    ...matchedTags,
    ...itemNames,
    ...itemCategories,
    ...restaurantNames
  ];

  return [...new Set(allSuggestions)].slice(0, 8);
};
