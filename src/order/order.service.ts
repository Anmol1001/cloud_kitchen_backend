import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DatabaseService } from 'src/database/database.service';
import { PlaceOrderDto } from './dto/place-order.dto';
import { OrderStatus } from 'generated/prisma/enums';

@Injectable()
export class OrderService {
  constructor(private readonly databaseService: DatabaseService) {}

  async placeOrder(userId: string, dto: PlaceOrderDto) {
    const cart = await this.databaseService.cart.findFirst({
      where: { userId },
      include: {
        cartItems: {
          include: { menu: true },
        },
      },
    });

    if (!cart || cart.cartItems.length === 0) {
      throw new BadRequestException('Your cart is empty');
    }

    const address = await this.databaseService.userAddress.findFirst({
      where: { id: dto.deliveryAddressId, userId },
    });
    if (!address) throw new NotFoundException('Delivery address not found');

    const deliveryFee = await this.calculateDeliveryFee(
      cart.restaurantId,
      address.latitude,
      address.longitude,
      cart.restaurantId,
    );

    const subTotal = cart.cartItems.reduce(
      (sum, items) => sum + items.unitPrice * items.quantity,
      0,
    );

    let discountAmount = 0;
    if (dto.couponId) {
      discountAmount = await this.applyCoupon(dto.couponId, userId, subTotal);
    }

    const tipAmount = dto.tipAmount ?? 0;
    const totalAmount = subTotal + deliveryFee - discountAmount + tipAmount;

    // Step 6 — Create the order with all items in a transaction
    // Transaction means: either everything succeeds or nothing is saved
    const order = await this.databaseService.$transaction(async (tx) => {
      // Create order
      const newOrder = await tx.order.create({
        data: {
          userId,
          restaurantId: cart.restaurantId,
          deliveryAddressId: dto.deliveryAddressId,
          couponId: dto.couponId,
          deliveryType: dto.deliveryType,
          deliveryFee,
          tipAmount,
          subTotal,
          discountAmount,
          totalAmount,
          paymentMethod: dto.paymentMethod,
          deliveryInstructions: dto.deliveryInstructions,
          // Create order items from cart items
          orderItems: {
            create: cart.cartItems.map((item) => ({
              menuItemId: item.menuItemId,
              name: item.menu.name,
              price: item.unitPrice,
              quantity: item.quantity,
            })),
          },
          // Create first status log
          orderStatusLogs: {
            create: {
              status: OrderStatus.PLACED,
              note: 'Order placed successfully',
            },
          },
        },
        include: {
          orderItems: true,
          orderStatusLogs: true,
        },
      });

      // Update coupon usage count if coupon was used
      if (dto.couponId) {
        await tx.coupon.update({
          where: { id: dto.couponId },
          data: { usageCount: { increment: 1 } },
        });

        // Record that this user used this coupon
        await tx.userCoupon.create({
          data: { userId, couponId: dto.couponId },
        });
      }

      // Clear the cart after order is placed
      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
      await tx.cart.delete({ where: { id: cart.id } });

      return newOrder;
    });

    return order;
  }

  async getMyOrders(userId: string) {
    return this.databaseService.order.findMany({
      where: { userId },
      orderBy: { placedAt: 'desc' },
      include: {
        restaurant: {
          select: { id: true, name: true, logo_url: true },
        },
        orderItems: true,
        orderStatusLogs: {
          orderBy: { changedAt: 'desc' },
        },
      },
    });
  }

  async getOrderById(id: string, userId: string) {
    const order = await this.databaseService.order.findFirst({
      where: { id, userId },
      include: {
        restaurant: {
          select: { id: true, name: true, logo_url: true, address: true },
        },
        deliveryAddress: true,
        orderItems: true,
        orderStatusLogs: {
          orderBy: { changedAt: 'asc' },
        },
        coupon: true,
      },
    });

    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  async updateOrderStatus(orderId: string, status: OrderStatus, note?: string) {
    const order = await this.databaseService.order.findUnique({
      where: { id: orderId },
    });
    if (!order) throw new NotFoundException('Order not found');

    // Update order status and log it
    return this.databaseService.$transaction(async (tx) => {
      const updated = await tx.order.update({
        where: { id: orderId },
        data: {
          status,
          // Set deliveredAt when order is delivered
          ...(status === OrderStatus.DELIVERED && {
            deliveredAt: new Date(),
          }),
        },
      });

      await tx.orderStatusLog.create({
        data: { orderId, status, note },
      });

      return updated;
    });
  }

  // ── Helpers ──────────────────────────────────────────────
  private async calculateDeliveryFee(
    restaurantId: string,
    userLat: number,
    userLng: number,
    _restaurantId: string,
  ): Promise<number> {
    const restaurant = await this.databaseService.restaurant.findUnique({
      where: { id: restaurantId },
    });
    if (!restaurant) return 0;

    const distanceKm = this.haversineDistance(
      restaurant.latitude,
      restaurant.longitude,
      userLat,
      userLng,
    );

    const zone = await this.databaseService.deliveryZones.findFirst({
      where: {
        restaurantId,
        minDistanceKm: { lte: distanceKm },
        maxDistanceKm: { gte: distanceKm },
      },
      orderBy: { minDistanceKm: 'asc' },
    });

    if (!zone) {
      throw new BadRequestException('Delivery is not available your location');
    }

    return zone.deliveryFee;
  }

  private haversineDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
  ): number {
    const R = 6371; //Earth radius in km
    const dLat = this.toRad(lat2 - lat1);
    const dLon = this.toRad(lon1 - lon2);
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

  private async applyCoupon(
    couponId: string,
    userId: string,
    subTotal: number,
  ): Promise<number> {
    const coupon = await this.databaseService.coupon.findUnique({
      where: { id: couponId },
    });

    if (!coupon) throw new NotFoundException('Coupon not found');
    if (!coupon.isActive) throw new BadRequestException('Coupon is not active');

    const now = new Date();
    if (now < coupon.validFrom || now > coupon.validUntil) {
      throw new BadRequestException('Coupon has expired');
    }

    if (coupon.usageCount >= coupon.usageLimit) {
      throw new BadRequestException('Coupon usage limit reached');
    }

    // Check if user already used this coupon
    const alreadyUsed = await this.databaseService.userCoupon.findFirst({
      where: { userId, couponId },
    });
    if (alreadyUsed) {
      throw new BadRequestException('You have already used this coupon');
    }

    // Calculate discount
    let discount = 0;
    if (coupon.discountType === 'PERCENTAGE' && coupon.discountValue) {
      discount = (subTotal * coupon.discountValue) / 100;
      if (coupon.maxDiscountAmount) {
        discount = Math.min(discount, coupon.maxDiscountAmount);
      }
    } else if (coupon.discountType === 'FLAT' && coupon.discountValue) {
      discount = coupon.discountValue;
    }

    if (coupon.minDiscountAmount && subTotal < coupon.minDiscountAmount) {
      throw new BadRequestException(
        `Minimum order amount for this coupon is ${coupon.minDiscountAmount}`,
      );
    }

    return discount;
  }
}
