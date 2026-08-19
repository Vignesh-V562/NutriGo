const cache = require('../utils/cache');
const RestaurantRepository = require('../repositories/RestaurantRepository');
const RestaurantService = require('../services/RestaurantService');

jest.mock('../repositories/RestaurantRepository');

// Mock the Redis cache utility
const mockCacheStore = new Map();
jest.mock('../utils/cache', () => {
  let isReady = true;
  return {
    get: jest.fn().mockImplementation(async (key) => {
      if (!isReady) return null;
      return mockCacheStore.get(key) || null;
    }),
    set: jest.fn().mockImplementation(async (key, val, ttl) => {
      if (!isReady) return;
      mockCacheStore.set(key, val);
    }),
    del: jest.fn().mockImplementation(async (key) => {
      if (!isReady) return;
      mockCacheStore.delete(key);
    }),
    delPattern: jest.fn().mockImplementation(async (pattern) => {
      if (!isReady) return;
      const regex = new RegExp(pattern.replace('*', '.*'));
      for (const k of mockCacheStore.keys()) {
        if (regex.test(k)) {
          mockCacheStore.delete(k);
        }
      }
    }),
    isReady: () => isReady,
    setReady: (status) => { isReady = status; }
  };
});

describe('Redis Cache-Aside Integration', () => {
  beforeEach(() => {
    mockCacheStore.clear();
    jest.clearAllMocks();
    require('../utils/cache').setReady(true);
  });

  it('should fetch from repository and populate cache on cache miss', async () => {
    const mockRestaurant = { _id: 'res_123', name: 'Burger Palace', isActive: true };
    RestaurantRepository.findById.mockResolvedValue(mockRestaurant);

    // First call: Cache miss
    const result1 = await RestaurantService.getRestaurantById('res_123');
    expect(result1).toEqual(mockRestaurant);
    expect(RestaurantRepository.findById).toHaveBeenCalledTimes(1);

    // Verify cache set
    const cachedVal = await cache.get('restaurants:details:res_123');
    expect(cachedVal).toEqual(mockRestaurant);

    // Second call: Cache hit
    const result2 = await RestaurantService.getRestaurantById('res_123');
    expect(result2).toEqual(mockRestaurant);
    // Should still be only 1 call to database repository
    expect(RestaurantRepository.findById).toHaveBeenCalledTimes(1);
  });

  it('should invalidate list cache when a new restaurant is created', async () => {
    const mockRestaurant = { _id: 'res_456', name: 'Noodle Spot' };
    RestaurantRepository.create.mockResolvedValue(mockRestaurant);

    // Preset some list caches
    await cache.set('restaurants:list:page=1:limit=10:search=:cuisine=', [{ name: 'Dummy' }]);

    // Create a new restaurant
    await RestaurantService.createRestaurant({ name: 'Noodle Spot' });

    // Verify list cache got cleared
    const cachedList = await cache.get('restaurants:list:page=1:limit=10:search=:cuisine=');
    expect(cachedList).toBeNull();
  });

  it('should fall back gracefully to repository when cache service is offline', async () => {
    // Set caching service offline
    require('../utils/cache').setReady(false);
    
    const mockRestaurant = { _id: 'res_789', name: 'Graceful Grill' };
    RestaurantRepository.findById.mockResolvedValue(mockRestaurant);

    // Read details
    const result = await RestaurantService.getRestaurantById('res_789');
    expect(result).toEqual(mockRestaurant);
    expect(RestaurantRepository.findById).toHaveBeenCalledTimes(1);

    // Cache should remain empty
    const cachedVal = await cache.get('restaurants:details:res_789');
    expect(cachedVal).toBeNull();
  });
});
