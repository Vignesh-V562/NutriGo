const request = require('supertest');
const app = require('../app');
const RestaurantRepository = require('../repositories/RestaurantRepository');
const RestaurantService = require('../services/RestaurantService');

jest.mock('../repositories/RestaurantRepository');

describe('Geospatial Proximity Queries (Restaurants Near Me)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Location mapping on restaurant creation', () => {
    it('should translate flat lat/lng coordinates to GeoJSON structure', async () => {
      const mockResult = {
        name: 'Geo Pizza',
        location: { lat: 13.0827, lng: 80.2707 },
        locationGeo: { type: 'Point', coordinates: [80.2707, 13.0827] }
      };

      RestaurantRepository.create.mockResolvedValue(mockResult);

      const res = await RestaurantService.createRestaurant({
        name: 'Geo Pizza',
        location: { lat: 13.0827, lng: 80.2707 }
      });

      expect(res.locationGeo).toEqual({
        type: 'Point',
        coordinates: [80.2707, 13.0827] // Longitude first!
      });
    });
  });

  describe('Proximity sorting query parameters', () => {
    it('should query with $near geometry when lat and lng are provided', async () => {
      const mockRestaurants = [
        { name: 'Close Restaurant', location: { lat: 13.0827, lng: 80.2707 } }
      ];

      RestaurantRepository.findPaginated.mockResolvedValue(mockRestaurants);
      RestaurantRepository.count.mockResolvedValue(1);

      const res = await request(app)
        .get('/api/restaurants?lat=13.0827&lng=80.2707&maxDistance=5000');

      expect(res.statusCode).toEqual(200);
      expect(RestaurantRepository.findPaginated).toHaveBeenCalledWith(
        expect.objectContaining({
          query: expect.objectContaining({
            locationGeo: {
              $near: {
                $geometry: {
                  type: 'Point',
                  coordinates: [80.2707, 13.0827]
                },
                $maxDistance: 5000
              }
            }
          })
        })
      );
    });
  });
});
