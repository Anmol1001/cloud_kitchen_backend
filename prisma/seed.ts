import { PrismaClient } from '../generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcryptjs';

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL as string,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🌱 Starting seed...');

  // ── Clean existing data (order matters due to foreign keys) ──
  await prisma.rating.deleteMany();
  await prisma.orderStatusLog.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.userCoupon.deleteMany();
  await prisma.coupon.deleteMany();
  await prisma.menuItemsFoodCategory.deleteMany();
  await prisma.menuItemDeal.deleteMany();
  await prisma.menuItems.deleteMany();
  await prisma.menuSubCategory.deleteMany();
  await prisma.menuCategory.deleteMany();
  await prisma.restaurantDeal.deleteMany();
  await prisma.deal.deleteMany();
  await prisma.deliveryZones.deleteMany();
  await prisma.restaurantCuisine.deleteMany();
  await prisma.restaurantOperatingHours.deleteMany();
  await prisma.restaurant.deleteMany();
  await prisma.cuisine.deleteMany();
  await prisma.foodCategory.deleteMany();
  await prisma.otp.deleteMany();
  await prisma.userAddress.deleteMany();
  await prisma.user.deleteMany();

  console.log('🧹 Cleaned existing data');

  // ── Users ────────────────────────────────────────────────
  const hashedPassword = await bcrypt.hash('password123', 10);

  const customer = await prisma.user.create({
    data: {
      email: 'customer@test.com',
      password: hashedPassword,
      name: 'Anmol Sharma',
      phone: '9800000001',
      accountStatus: 'VERIFIED',
      role: 'CUSTOMER',
    },
  });

  const admin = await prisma.user.create({
    data: {
      email: 'admin@test.com',
      password: hashedPassword,
      name: 'Admin User',
      phone: '9800000002',
      accountStatus: 'VERIFIED',
      role: 'ADMIN',
    },
  });

  const deliveryPartner = await prisma.user.create({
    data: {
      email: 'delivery@test.com',
      password: hashedPassword,
      name: 'Ram Bahadur',
      phone: '9800000003',
      accountStatus: 'VERIFIED',
      role: 'DELIVERY_PARTNER',
    },
  });

  console.log('✅ Users created');

  // ── User Addresses ───────────────────────────────────────
  const customerAddress = await prisma.userAddress.create({
    data: {
      userId: customer.id,
      label: 'HOME',
      addressLine: 'Thamel, Kathmandu',
      landmark: 'Near Thamel Chowk',
      latitude: 27.7152,
      longitude: 85.3123,
      isDefault: true,
    },
  });

  await prisma.userAddress.create({
    data: {
      userId: customer.id,
      label: 'WORK',
      addressLine: 'New Baneshwor, Kathmandu',
      landmark: 'Near City Center Mall',
      latitude: 27.6933,
      longitude: 85.3433,
      isDefault: false,
    },
  });

  console.log('✅ User addresses created');

  // ── Cuisines ─────────────────────────────────────────────
  const [
    nepaliCuisine,
    chineseCuisine,
    indianCuisine,
    italianCuisine,
    fastFoodCuisine,
  ] = await Promise.all([
    prisma.cuisine.create({
      data: {
        name: 'Nepali',
        icon_url: 'https://picsum.photos/seed/nepali/100',
      },
    }),
    prisma.cuisine.create({
      data: {
        name: 'Chinese',
        icon_url: 'https://picsum.photos/seed/chinese/100',
      },
    }),
    prisma.cuisine.create({
      data: {
        name: 'Indian',
        icon_url: 'https://picsum.photos/seed/indian/100',
      },
    }),
    prisma.cuisine.create({
      data: {
        name: 'Italian',
        icon_url: 'https://picsum.photos/seed/italian/100',
      },
    }),
    prisma.cuisine.create({
      data: {
        name: 'Fast Food',
        icon_url: 'https://picsum.photos/seed/fastfood/100',
      },
    }),
  ]);

  console.log('✅ Cuisines created');

  // ── Food Categories ──────────────────────────────────────
  const [
    momoCategory,
    pizzaCategory,
    burgerCategory,
    biryaniCategory,
    thukpaCategory,
    coffeeCategory,
    desertCategory,
    sandwichCategory,
  ] = await Promise.all([
    prisma.foodCategory.create({
      data: {
        name: 'Momo',
        iconUrl: 'https://picsum.photos/seed/momo/100',
        displayOrder: 1,
      },
    }),
    prisma.foodCategory.create({
      data: {
        name: 'Pizza',
        iconUrl: 'https://picsum.photos/seed/pizza/100',
        displayOrder: 2,
      },
    }),
    prisma.foodCategory.create({
      data: {
        name: 'Burger',
        iconUrl: 'https://picsum.photos/seed/burger/100',
        displayOrder: 3,
      },
    }),
    prisma.foodCategory.create({
      data: {
        name: 'Biryani',
        iconUrl: 'https://picsum.photos/seed/biryani/100',
        displayOrder: 4,
      },
    }),
    prisma.foodCategory.create({
      data: {
        name: 'Thukpa',
        iconUrl: 'https://picsum.photos/seed/thukpa/100',
        displayOrder: 5,
      },
    }),
    prisma.foodCategory.create({
      data: {
        name: 'Coffee',
        iconUrl: 'https://picsum.photos/seed/coffee/100',
        displayOrder: 6,
      },
    }),
    prisma.foodCategory.create({
      data: {
        name: 'Dessert',
        iconUrl: 'https://picsum.photos/seed/dessert/100',
        displayOrder: 7,
      },
    }),
    prisma.foodCategory.create({
      data: {
        name: 'Sandwich',
        iconUrl: 'https://picsum.photos/seed/sandwich/100',
        displayOrder: 8,
      },
    }),
  ]);

  console.log('✅ Food categories created');

  // ── Restaurants ──────────────────────────────────────────
  // Note: all near Thamel, Kathmandu (27.7152, 85.3123)
  // so the seeded customer address will get delivery matches

  const momoHouse = await prisma.restaurant.create({
    data: {
      name: 'Momo House Thamel',
      description: 'Best momos in Kathmandu — steamed, fried, jhol, and more.',
      logo_url: 'https://picsum.photos/seed/momohouse/200',
      banner_url: 'https://picsum.photos/seed/momohouse-banner/800/400',
      latitude: 27.7165,
      longitude: 85.314,
      address: 'Thamel Marg, Kathmandu',
      isActive: true,
      isFeatured: true,
      averageRating: 4.5,
      totalRating: 230,
    },
  });

  const pizzaHub = await prisma.restaurant.create({
    data: {
      name: 'Pizza Hub Kathmandu',
      description: 'Authentic Italian pizza with a Nepali twist.',
      logo_url: 'https://picsum.photos/seed/pizzahub/200',
      banner_url: 'https://picsum.photos/seed/pizzahub-banner/800/400',
      latitude: 27.7145,
      longitude: 85.3115,
      address: 'Paknajol, Thamel, Kathmandu',
      isActive: true,
      isFeatured: false,
      averageRating: 4.2,
      totalRating: 180,
    },
  });

  const burgerPoint = await prisma.restaurant.create({
    data: {
      name: 'Burger Point',
      description: 'Juicy burgers, crispy fries, and thick shakes.',
      logo_url: 'https://picsum.photos/seed/burgerpoint/200',
      banner_url: 'https://picsum.photos/seed/burgerpoint-banner/800/400',
      latitude: 27.716,
      longitude: 85.313,
      address: 'Chhetrapati, Kathmandu',
      isActive: true,
      isFeatured: true,
      averageRating: 4.0,
      totalRating: 150,
    },
  });

  const biryaniKitchen = await prisma.restaurant.create({
    data: {
      name: 'Biryani Kitchen',
      description: 'Hyderabadi dum biryani brought to Kathmandu.',
      logo_url: 'https://picsum.photos/seed/biryanikitchen/200',
      banner_url: 'https://picsum.photos/seed/biryanikitchen-banner/800/400',
      latitude: 27.714,
      longitude: 85.311,
      address: 'Jyatha, Thamel, Kathmandu',
      isActive: true,
      isFeatured: false,
      averageRating: 4.3,
      totalRating: 200,
    },
  });

  console.log('✅ Restaurants created');

  // ── Restaurant Cuisines (many-to-many links) ─────────────
  await Promise.all([
    // Momo House → Nepali, Chinese
    prisma.restaurantCuisine.create({
      data: { restaurantId: momoHouse.id, cuisineId: nepaliCuisine.id },
    }),
    prisma.restaurantCuisine.create({
      data: { restaurantId: momoHouse.id, cuisineId: chineseCuisine.id },
    }),
    // Pizza Hub → Italian
    prisma.restaurantCuisine.create({
      data: { restaurantId: pizzaHub.id, cuisineId: italianCuisine.id },
    }),
    // Burger Point → Fast Food
    prisma.restaurantCuisine.create({
      data: { restaurantId: burgerPoint.id, cuisineId: fastFoodCuisine.id },
    }),
    // Biryani Kitchen → Indian, Nepali
    prisma.restaurantCuisine.create({
      data: { restaurantId: biryaniKitchen.id, cuisineId: indianCuisine.id },
    }),
    prisma.restaurantCuisine.create({
      data: { restaurantId: biryaniKitchen.id, cuisineId: nepaliCuisine.id },
    }),
  ]);

  console.log('✅ Restaurant cuisines linked');

  // ── Operating Hours (all 7 days for each restaurant) ────
  const restaurants = [momoHouse, pizzaHub, burgerPoint, biryaniKitchen];
  const hoursData = restaurants.flatMap((restaurant) =>
    Array.from({ length: 7 }, (_, dayOfWeek) => ({
      restaurantId: restaurant.id,
      dayOfWeek,
      openTime: '10:00',
      closeTime: '22:00',
      isClosed: dayOfWeek === 0, // closed on Sundays
    })),
  );

  await prisma.restaurantOperatingHours.createMany({ data: hoursData });

  console.log('✅ Operating hours created');

  // ── Delivery Zones ───────────────────────────────────────
  const deliveryZoneData = restaurants.flatMap((restaurant) => [
    {
      restaurantId: restaurant.id,
      minDistanceKm: 0,
      maxDistanceKm: 3,
      deliveryFee: 30,
      estimatedTimeMin: 20,
      estimatedTimeMax: 30,
      isBolt: false,
    },
    {
      restaurantId: restaurant.id,
      minDistanceKm: 3,
      maxDistanceKm: 7,
      deliveryFee: 60,
      estimatedTimeMin: 30,
      estimatedTimeMax: 45,
      isBolt: false,
    },
    {
      restaurantId: restaurant.id,
      minDistanceKm: 7,
      maxDistanceKm: 15,
      deliveryFee: 100,
      estimatedTimeMin: 45,
      estimatedTimeMax: 60,
      isBolt: false,
    },
  ]);

  await prisma.deliveryZones.createMany({ data: deliveryZoneData });

  console.log('✅ Delivery zones created');

  // ── Menu Categories ──────────────────────────────────────
  const momoHouseStarters = await prisma.menuCategory.create({
    data: {
      restaurantId: momoHouse.id,
      name: 'Starters',
      displayOrder: 1,
      isActive: true,
    },
  });

  const momoHouseMainCourse = await prisma.menuCategory.create({
    data: {
      restaurantId: momoHouse.id,
      name: 'Main Course',
      displayOrder: 2,
      isActive: true,
    },
  });

  const momoHouseDrinks = await prisma.menuCategory.create({
    data: {
      restaurantId: momoHouse.id,
      name: 'Drinks',
      displayOrder: 3,
      isActive: true,
    },
  });

  const pizzaHubCategory = await prisma.menuCategory.create({
    data: {
      restaurantId: pizzaHub.id,
      name: 'Pizzas',
      displayOrder: 1,
      isActive: true,
    },
  });

  const burgerPointCategory = await prisma.menuCategory.create({
    data: {
      restaurantId: burgerPoint.id,
      name: 'Burgers',
      displayOrder: 1,
      isActive: true,
    },
  });

  const biryaniKitchenCategory = await prisma.menuCategory.create({
    data: {
      restaurantId: biryaniKitchen.id,
      name: 'Biryani',
      displayOrder: 1,
      isActive: true,
    },
  });

  console.log('✅ Menu categories created');

  // ── Menu Sub Categories ──────────────────────────────────
  const steamedSubCat = await prisma.menuSubCategory.create({
    data: {
      categoryId: momoHouseStarters.id,
      name: 'Steamed',
      displayOrder: 1,
      isActive: true,
    },
  });

  const friedSubCat = await prisma.menuSubCategory.create({
    data: {
      categoryId: momoHouseStarters.id,
      name: 'Fried',
      displayOrder: 2,
      isActive: true,
    },
  });

  console.log('✅ Menu sub categories created');

  // ── Menu Items ───────────────────────────────────────────
  // Momo House items
  const chickenMomo = await prisma.menuItems.create({
    data: {
      restaurantId: momoHouse.id,
      categoryId: momoHouseStarters.id,
      subCategoryId: steamedSubCat.id,
      name: 'Chicken Momo',
      description: 'Juicy chicken filled steamed dumplings — 10 pieces',
      price: 180,
      image_url: 'https://picsum.photos/seed/chicken-momo/400/300',
      isVeg: false,
      isAvailable: true,
      isBestseller: true,
      prepTime: 15,
    },
  });

  const vegMomo = await prisma.menuItems.create({
    data: {
      restaurantId: momoHouse.id,
      categoryId: momoHouseStarters.id,
      subCategoryId: steamedSubCat.id,
      name: 'Veg Momo',
      description: 'Fresh vegetable filled steamed dumplings — 10 pieces',
      price: 150,
      image_url: 'https://picsum.photos/seed/veg-momo/400/300',
      isVeg: true,
      isAvailable: true,
      isBestseller: false,
      prepTime: 15,
    },
  });

  const friedMomo = await prisma.menuItems.create({
    data: {
      restaurantId: momoHouse.id,
      categoryId: momoHouseStarters.id,
      subCategoryId: friedSubCat.id,
      name: 'Fried Chicken Momo',
      description: 'Crispy fried chicken momo — 10 pieces',
      price: 200,
      image_url: 'https://picsum.photos/seed/fried-momo/400/300',
      isVeg: false,
      isAvailable: true,
      isBestseller: true,
      prepTime: 20,
    },
  });

  const thukpa = await prisma.menuItems.create({
    data: {
      restaurantId: momoHouse.id,
      categoryId: momoHouseMainCourse.id,
      name: 'Chicken Thukpa',
      description: 'Tibetan noodle soup with chicken and vegetables',
      price: 220,
      image_url: 'https://picsum.photos/seed/thukpa/400/300',
      isVeg: false,
      isAvailable: true,
      isBestseller: false,
      prepTime: 20,
    },
  });

  const lassi = await prisma.menuItems.create({
    data: {
      restaurantId: momoHouse.id,
      categoryId: momoHouseDrinks.id,
      name: 'Sweet Lassi',
      description: 'Chilled sweet yogurt drink',
      price: 120,
      image_url: 'https://picsum.photos/seed/lassi/400/300',
      isVeg: true,
      isAvailable: true,
      isBestseller: false,
      prepTime: 5,
    },
  });

  // Pizza Hub items
  const margherita = await prisma.menuItems.create({
    data: {
      restaurantId: pizzaHub.id,
      categoryId: pizzaHubCategory.id,
      name: 'Margherita Pizza',
      description: 'Classic tomato sauce, mozzarella, fresh basil',
      price: 450,
      image_url: 'https://picsum.photos/seed/margherita/400/300',
      isVeg: true,
      isAvailable: true,
      isBestseller: true,
      prepTime: 25,
    },
  });

  const pepperoniPizza = await prisma.menuItems.create({
    data: {
      restaurantId: pizzaHub.id,
      categoryId: pizzaHubCategory.id,
      name: 'Pepperoni Pizza',
      description: 'Loaded with pepperoni and extra cheese',
      price: 550,
      image_url: 'https://picsum.photos/seed/pepperoni/400/300',
      isVeg: false,
      isAvailable: true,
      isBestseller: true,
      prepTime: 25,
    },
  });

  // Burger Point items
  const chickenBurger = await prisma.menuItems.create({
    data: {
      restaurantId: burgerPoint.id,
      categoryId: burgerPointCategory.id,
      name: 'Classic Chicken Burger',
      description: 'Crispy chicken patty with lettuce, tomato and mayo',
      price: 280,
      image_url: 'https://picsum.photos/seed/chicken-burger/400/300',
      isVeg: false,
      isAvailable: true,
      isBestseller: true,
      prepTime: 15,
    },
  });

  const vegBurger = await prisma.menuItems.create({
    data: {
      restaurantId: burgerPoint.id,
      categoryId: burgerPointCategory.id,
      name: 'Veg Burger',
      description: 'Aloo tikki patty with fresh veggies',
      price: 220,
      image_url: 'https://picsum.photos/seed/veg-burger/400/300',
      isVeg: true,
      isAvailable: true,
      isBestseller: false,
      prepTime: 12,
    },
  });

  // Biryani Kitchen items
  const chickenBiryani = await prisma.menuItems.create({
    data: {
      restaurantId: biryaniKitchen.id,
      categoryId: biryaniKitchenCategory.id,
      name: 'Chicken Dum Biryani',
      description: 'Slow cooked Hyderabadi biryani with raita',
      price: 380,
      image_url: 'https://picsum.photos/seed/chicken-biryani/400/300',
      isVeg: false,
      isAvailable: true,
      isBestseller: true,
      prepTime: 30,
    },
  });

  const vegBiryani = await prisma.menuItems.create({
    data: {
      restaurantId: biryaniKitchen.id,
      categoryId: biryaniKitchenCategory.id,
      name: 'Veg Biryani',
      description: 'Fragrant basmati rice with mixed vegetables',
      price: 300,
      image_url: 'https://picsum.photos/seed/veg-biryani/400/300',
      isVeg: true,
      isAvailable: true,
      isBestseller: false,
      prepTime: 25,
    },
  });

  console.log('✅ Menu items created');

  // ── Link Menu Items to Food Categories ──────────────────
  await Promise.all([
    // Momos → Momo food category
    prisma.menuItemsFoodCategory.create({
      data: { menuItemId: chickenMomo.id, foodCategoryId: momoCategory.id },
    }),
    prisma.menuItemsFoodCategory.create({
      data: { menuItemId: vegMomo.id, foodCategoryId: momoCategory.id },
    }),
    prisma.menuItemsFoodCategory.create({
      data: { menuItemId: friedMomo.id, foodCategoryId: momoCategory.id },
    }),
    // Thukpa → Thukpa food category
    prisma.menuItemsFoodCategory.create({
      data: { menuItemId: thukpa.id, foodCategoryId: thukpaCategory.id },
    }),
    // Pizzas → Pizza food category
    prisma.menuItemsFoodCategory.create({
      data: { menuItemId: margherita.id, foodCategoryId: pizzaCategory.id },
    }),
    prisma.menuItemsFoodCategory.create({
      data: { menuItemId: pepperoniPizza.id, foodCategoryId: pizzaCategory.id },
    }),
    // Burgers → Burger food category
    prisma.menuItemsFoodCategory.create({
      data: { menuItemId: chickenBurger.id, foodCategoryId: burgerCategory.id },
    }),
    prisma.menuItemsFoodCategory.create({
      data: { menuItemId: vegBurger.id, foodCategoryId: burgerCategory.id },
    }),
    // Biryanis → Biryani food category
    prisma.menuItemsFoodCategory.create({
      data: {
        menuItemId: chickenBiryani.id,
        foodCategoryId: biryaniCategory.id,
      },
    }),
    prisma.menuItemsFoodCategory.create({
      data: { menuItemId: vegBiryani.id, foodCategoryId: biryaniCategory.id },
    }),
    // Lassi → Coffee/Drinks (closest category)
    prisma.menuItemsFoodCategory.create({
      data: { menuItemId: lassi.id, foodCategoryId: coffeeCategory.id },
    }),
  ]);

  console.log('✅ Menu items linked to food categories');

  // ── Coupons ──────────────────────────────────────────────
  await prisma.coupon.create({
    data: {
      code: 'WELCOME100',
      description: 'Get Rs 100 off on your first order above Rs 500',
      discountType: 'FLAT',
      discountValue: 100,
      minDiscountAmount: 500,
      maxDiscountAmount: 100,
      validFrom: new Date(),
      validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      usageLimit: 1000,
      usageCount: 0,
      isActive: true,
    },
  });

  await prisma.coupon.create({
    data: {
      code: 'SAVE20',
      description: 'Get 20% off up to Rs 200 on any order',
      discountType: 'PERCENTAGE',
      discountValue: 20,
      minDiscountAmount: 300,
      maxDiscountAmount: 200,
      validFrom: new Date(),
      validUntil: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 days
      usageLimit: 500,
      usageCount: 0,
      isActive: true,
    },
  });

  console.log('✅ Coupons created');

  console.log('');
  console.log('🎉 Seed completed successfully!');
  console.log('');
  console.log('Test credentials:');
  console.log('  Customer  → customer@test.com / password123');
  console.log('  Admin     → admin@test.com / password123');
  console.log('  Delivery  → delivery@test.com / password123');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
