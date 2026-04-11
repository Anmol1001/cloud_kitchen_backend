import { Injectable } from '@nestjs/common';
import { DatabaseService } from 'src/database/database.service';
import { HomeFeedDto, SearchDto } from './dto/home-feed.dto';

@Injectable()
export class DiscoveryService {
  constructor(private readonly databaseService: DatabaseService) {}

  // ── Home Feed ────────────────────────────────────────────

  async getHomeFeed(dto: HomeFeedDto) {
    const radiusKm = dto.radiusKm ?? 10;

    // Get all active restaurants
    const restaurants = await this.databaseService.restaurant.findMany({
      where: { isActive: true },
      include: {
        restaurantCuisines: {
          include: { cuisine: true },
        },
        restaurantOperatingHours: true,
        deliveryZones: true,
        coupons: {
          // ← add this
          where: {
            isActive: true,
            validUntil: { gte: new Date() },
          },
        },
      },
    });

    // Filter by radius and attach distance + delivery info
    const nearby = restaurants
      .map((restaurant) => {
        const distanceKm = this.haversineDistance(
          dto.latitude,
          dto.longitude,
          restaurant.latitude,
          restaurant.longitude,
        );

        // Find matching delivery zone for this distance
        const zone = restaurant.deliveryZones.find(
          (z) => z.minDistanceKm <= distanceKm && z.maxDistanceKm > distanceKm,
        );

        return {
          ...restaurant,
          distanceKm: Math.round(distanceKm * 10) / 10, // round to 1 decimal
          deliveryFee: zone?.deliveryFee ?? null,
          estimatedTimeMin: zone?.estimatedTimeMin ?? null,
          estimatedTimeMax: zone?.estimatedTimeMax ?? null,
          isDeliverable: !!zone,
        };
      })
      .filter((r) => r.distanceKm <= radiusKm && r.isDeliverable);

    // Sort by distance by default
    nearby.sort((a, b) => a.distanceKm - b.distanceKm);

    // Build sections for home screen
    return {
      featured: nearby.filter((r) => r.isFeatured),
      allRestaurants: nearby,
      totalCount: nearby.length,
    };
  }

  async search(dto: SearchDto) {
    const restaurants = await this.databaseService.restaurant.findMany({
      where: {
        isActive: true,
        // Search by name if query provided
        ...(dto.query && {
          name: {
            contains: dto.query,
            mode: 'insensitive', // case insensitive search
          },
        }),
        // Filter by cuisine if provided
        ...(dto.cuisineId && {
          restaurantCuisines: {
            some: { cuisineId: dto.cuisineId },
          },
        }),
        // Filter by minimum rating
        ...(dto.minRating && {
          averageRating: { gte: dto.minRating },
        }),
      },
      include: {
        restaurantCuisines: {
          include: { cuisine: true },
        },
        deliveryZones: true,
        coupons: {
          // ← add this
          where: {
            isActive: true,
            validUntil: { gte: new Date() },
          },
        },
      },
    });

    // Attach distance info
    let results = restaurants.map((restaurant) => {
      const distanceKm = this.haversineDistance(
        dto.latitude,
        dto.longitude,
        restaurant.latitude,
        restaurant.longitude,
      );

      const zone = restaurant.deliveryZones.find(
        (z) => z.minDistanceKm <= distanceKm && z.maxDistanceKm > distanceKm,
      );

      return {
        ...restaurant,
        distanceKm: Math.round(distanceKm * 10) / 10,
        deliveryFee: zone?.deliveryFee ?? null,
        estimatedTimeMin: zone?.estimatedTimeMin ?? null,
        estimatedTimeMax: zone?.estimatedTimeMax ?? null,
        isDeliverable: !!zone,
      };
    });

    // Apply veg filter — only restaurants that have veg items
    if (dto.isVeg) {
      const vegRestaurantIds = await this.getVegRestaurantIds();
      results = results.filter((r) => vegRestaurantIds.includes(r.id));
    }

    // Sort results
    if (dto.sortBy === 'rating') {
      results.sort((a, b) => b.averageRating - a.averageRating);
    } else if (dto.sortBy === 'deliveryTime') {
      results.sort(
        (a, b) => (a.estimatedTimeMin ?? 999) - (b.estimatedTimeMin ?? 999),
      );
    } else {
      // default sort by distance
      results.sort((a, b) => a.distanceKm - b.distanceKm);
    }

    return {
      results,
      totalCount: results.length,
    };
  }

  async searchAll(dto: SearchDto) {
    // Search restaurants
    const restaurants = await this.databaseService.restaurant.findMany({
      where: {
        isActive: true,
        ...(dto.query && {
          name: { contains: dto.query, mode: 'insensitive' },
        }),
        ...(dto.cuisineId && {
          restaurantCuisines: { some: { cuisineId: dto.cuisineId } },
        }),
        ...(dto.minRating && {
          averageRating: { gte: dto.minRating },
        }),
      },
      include: {
        restaurantCuisines: { include: { cuisine: true } },
        deliveryZones: true,
      },
    });

    // Search menu items
    const menuItems = await this.databaseService.menuItems.findMany({
      where: {
        isAvailable: true,
        ...(dto.query && {
          name: { contains: dto.query, mode: 'insensitive' },
        }),
        ...(dto.isVeg && { isVeg: true }),
      },
      include: {
        restaurant: {
          include: { deliveryZones: true },
        },
      },
      take: 10,
    });

    // Attach distance to restaurants
    let restaurantResults = restaurants.map((restaurant) => {
      const distanceKm = this.haversineDistance(
        dto.latitude,
        dto.longitude,
        restaurant.latitude,
        restaurant.longitude,
      );
      const zone = restaurant.deliveryZones.find(
        (z) => z.minDistanceKm <= distanceKm && z.maxDistanceKm > distanceKm,
      );
      return {
        ...restaurant,
        distanceKm: Math.round(distanceKm * 10) / 10,
        deliveryFee: zone?.deliveryFee ?? null,
        estimatedTimeMin: zone?.estimatedTimeMin ?? null,
        estimatedTimeMax: zone?.estimatedTimeMax ?? null,
        isDeliverable: !!zone,
      };
    });

    // Apply veg filter to restaurants
    if (dto.isVeg) {
      const vegRestaurantIds = await this.getVegRestaurantIds();
      restaurantResults = restaurantResults.filter((r) =>
        vegRestaurantIds.includes(r.id),
      );
    }

    // Attach distance to menu items
    const menuItemResults = menuItems.map((item) => {
      const distanceKm = this.haversineDistance(
        dto.latitude,
        dto.longitude,
        item.restaurant.latitude,
        item.restaurant.longitude,
      );
      return {
        id: item.id,
        name: item.name,
        price: item.price,
        image_url: item.image_url,
        isVeg: item.isVeg,
        restaurantId: item.restaurant.id,
        restaurantName: item.restaurant.name,
        distanceKm: Math.round(distanceKm * 10) / 10,
      };
    });

    return {
      restaurants: restaurantResults,
      menuItems: menuItemResults,
    };
  }

  // ── Food Categories with Items ───────────────────────────
  // This powers the "What's on your mind?" section

  async getFoodCategories() {
    return this.databaseService.foodCategory.findMany({
      orderBy: { displayOrder: 'asc' },
      include: {
        menuItemsFoodCategories: {
          take: 10, // intentional — home screen preview only
          include: {
            menuItem: {
              select: {
                id: true,
                name: true,
                price: true,
                image_url: true,
                isAvailable: true,
                avgRating: true,
                restaurant: {
                  select: {
                    id: true,
                    name: true,
                  },
                },
              },
            },
          },
        },
      },
    });
  }

  // Get menu items for a specific food category
  async getItemsByFoodCategory(
    foodCategoryId: string,
    latitude: number,
    longitude: number,
  ) {
    const items = await this.databaseService.menuItemsFoodCategory.findMany({
      where: { foodCategoryId },
      include: {
        menuItem: {
          include: {
            restaurant: {
              include: {
                deliveryZones: true,
              },
            },
          },
        },
      },
    });

    return items
      .filter((item) => item.menuItem.isAvailable)
      .map((item) => {
        const restaurant = item.menuItem.restaurant;
        const distanceKm = this.haversineDistance(
          latitude,
          longitude,
          restaurant.latitude,
          restaurant.longitude,
        );

        const zone = restaurant.deliveryZones.find(
          (z) => z.minDistanceKm <= distanceKm && z.maxDistanceKm > distanceKm,
        );

        return {
          ...item.menuItem,
          restaurant: {
            id: restaurant.id,
            name: restaurant.name,
            logo_url: restaurant.logo_url,
          },
          distanceKm: Math.round(distanceKm * 10) / 10,
          deliveryFee: zone?.deliveryFee ?? null,
          estimatedTimeMin: zone?.estimatedTimeMin ?? null,
        };
      });
  }

  // ── Helpers ──────────────────────────────────────────────

  private async getVegRestaurantIds(): Promise<string[]> {
    const vegItems = await this.databaseService.menuItems.findMany({
      where: { isVeg: true },
      select: { restaurantId: true },
      distinct: ['restaurantId'],
    });
    return vegItems.map((item) => item.restaurantId);
  }

  private haversineDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
  ): number {
    const R = 6371;
    const dLat = this.toRad(lat2 - lat1);
    const dLon = this.toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) *
        Math.cos(this.toRad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRad(value: number): number {
    return (value * Math.PI) / 180;
  }
}
