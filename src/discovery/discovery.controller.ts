import { Controller, Get, Param, Query } from '@nestjs/common';
import { DiscoveryService } from './discovery.service';
import { HomeFeedDto, SearchDto } from './dto/home-feed.dto';

// All discovery routes are PUBLIC — no auth needed to browse
@Controller('discovery')
export class DiscoveryController {
  constructor(private readonly discoveryService: DiscoveryService) {}

  // GET /discovery/feed?latitude=27.7172&longitude=85.3240
  @Get('feed')
  getHomeFeed(@Query() dto: HomeFeedDto) {
    return this.discoveryService.getHomeFeed(dto);
  }

  // GET /discovery/search?latitude=27.7172&longitude=85.3240&query=momo&sortBy=rating
  @Get('search')
  search(@Query() dto: SearchDto) {
    return this.discoveryService.search(dto);
  }

  // GET /discovery/search-all?latitude=...&longitude=...&query=momo&isVeg=true
  @Get('search-all')
  searchAll(@Query() dto: SearchDto) {
    return this.discoveryService.searchAll(dto);
  }

  // GET /discovery/food-categories
  @Get('food-categories')
  getFoodCategories() {
    return this.discoveryService.getFoodCategories();
  }

  // GET /discovery/food-category/:id?latitude=27.7172&longitude=85.3240
  @Get('food-category/:id')
  getItemsByFoodCategory(
    @Param('id') id: string,
    @Query('latitude') latitude: string,
    @Query('longitude') longitude: string,
  ) {
    return this.discoveryService.getItemsByFoodCategory(
      id,
      parseFloat(latitude),
      parseFloat(longitude),
    );
  }
}
