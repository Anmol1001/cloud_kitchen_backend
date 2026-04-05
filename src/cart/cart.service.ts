import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DatabaseService } from 'src/database/database.service';
import { AddItemDto } from './dto/add-item.dto';
import { UpdateItemDto } from './dto/update-item.dto';

type CartItemWithMenu = {
  id: string;
  quantity: number;
  unitPrice: number;
  menu: {
    id: string;
    name: string;
    price: number;
    image_url: string | null;
    isAvailable: boolean;
  };
};

type CartWithItems = {
  id: string;
  userId: string;
  restaurantId: string;
  cartItems: CartItemWithMenu[];
  restaurant: {
    id: string;
    name: string;
    logo_url: string;
  };
};

@Injectable()
export class CartService {
  constructor(private readonly databaseService: DatabaseService) {}

  // ── Helpers ─────────────────────────────────────────────

  private async getOrCreateCart(userId: string, restaurantId: string) {
    const existingCart = await this.databaseService.cart.findFirst({
      where: { userId },
      include: { cartItems: true },
    });

    if (existingCart && existingCart.restaurantId !== restaurantId) {
      throw new BadRequestException({
        code: 'CART_RESTAURANT_CONFLICT',
        message:
          'You already have items from another restaurant. Clear yout cart first.',
        existingRestaurantId: existingCart.restaurantId,
      });
    }

    if (existingCart) return existingCart;

    return this.databaseService.cart.create({
      data: { userId, restaurantId },
    });
  }

  // ── Main Methods ─────────────────────────────────────────

  async getCart(userId: string) {
    const cart = await this.databaseService.cart.findFirst({
      where: { userId },
      include: {
        cartItems: {
          include: {
            menu: {
              select: {
                id: true,
                name: true,
                price: true,
                image_url: true,
                isAvailable: true,
              },
            },
          },
        },
        restaurant: {
          select: {
            id: true,
            name: true,
            logo_url: true,
          },
        },
      },
    });
    if (!cart) return { cart: null, summary: null };

    return this.buildCartResponse(cart);
  }

  async addItem(userId: string, dto: AddItemDto) {
    const menuItem = await this.databaseService.menuItems.findUnique({
      where: { id: dto.menuItemId },
    });
    if (!menuItem) throw new NotFoundException('Menu item not found');

    if (menuItem.restaurantId !== dto.restaurantId) {
      throw new BadRequestException(
        'Menu item does not belong to this restaurant',
      );
    }

    if (!menuItem.isAvailable) {
      throw new BadRequestException('Meni Item is currently unavailable');
    }

    const cart = await this.getOrCreateCart(userId, dto.restaurantId);
    const existingItem = await this.databaseService.cartItem.findFirst({
      where: { cartId: cart.id, menuItemId: dto.menuItemId },
    });

    if (existingItem) {
      await this.databaseService.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: existingItem.quantity + dto.quantity },
      });
      return this.getCart(userId);
    } else {
      await this.databaseService.cartItem.create({
        data: {
          cartId: cart.id,
          menuItemId: dto.menuItemId,
          quantity: dto.quantity,
          unitPrice: menuItem.price,
        },
      });
      return this.getCart(userId);
    }
  }

  async updateItem(userId: string, cartItemId: string, dto: UpdateItemDto) {
    const cartItem = await this.databaseService.cartItem.findUnique({
      where: { id: cartItemId },
      include: { cart: true },
    });

    if (!cartItem) throw new NotFoundException('Cart item not found');

    if (cartItem.cart.userId !== userId) {
      throw new BadRequestException('This cart does not belong to you');
    }

    if (dto.quantity === 0) {
      await this.databaseService.cartItem.delete({
        where: { id: cartItemId },
      });
      return;
    }

    const remaining = await this.databaseService.cartItem.count({
      where: { cartId: cartItem.cartId },
    });

    if (remaining === 0) {
      await this.databaseService.cart.delete({
        where: { id: cartItem.cartId },
      });
      return { cart: null, summary: null };
    } else {
      await this.databaseService.cartItem.update({
        where: { id: cartItemId },
        data: { quantity: dto.quantity },
      });
    }

    return this.getCart(userId);
  }

  async clearCart(userId: string) {
    const cart = await this.databaseService.cart.findFirst({
      where: { userId },
    });

    if (!cart) throw new NotFoundException('No active cart found');

    await this.databaseService.cart.delete({ where: { id: cart.id } });

    return { message: 'Cart cleared successfully' };
  }

  // ── Cart Summary Builder ──────────────────────────────────
  private buildCartResponse(cart: CartWithItems) {
    const subtotal = cart.cartItems.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0,
    );

    const totalItems = cart.cartItems.reduce(
      (sum, item) => sum + item.quantity,
      0,
    );

    return {
      cart,
      summary: {
        totalItems,
        subtotal,
      },
    };
  }
}
