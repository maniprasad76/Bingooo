import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { db, saveDb } from '../common/database/store';


@Injectable()
export class CouponsService {
  /**
   * @param userId when known (checkout), per-customer limits are enforced too.
   */
  validateCoupon(code: string, orderSubtotal: number, userId?: string) {
    const coupon = db.coupons.find((c) => c.code.toUpperCase() === code.toUpperCase() && c.is_active);
    if (!coupon) {
      throw new NotFoundException({ code: 'COUPON_INVALID', message: 'Invalid or inactive coupon code' });
    }

    const now = Date.now();
    if (coupon.starts_at && Date.parse(coupon.starts_at) > now) {
      throw new BadRequestException({ code: 'COUPON_NOT_STARTED', message: 'This coupon is not active yet' });
    }
    if (coupon.ends_at && Date.parse(coupon.ends_at) < now) {
      throw new BadRequestException({ code: 'COUPON_EXPIRED', message: 'This coupon has expired' });
    }

    if (userId && coupon.per_user_limit) {
      const used = db.coupon_redemptions.filter((r) => r.coupon_id === coupon.id && r.user_id === userId).length;
      if (used >= Number(coupon.per_user_limit)) {
        throw new BadRequestException({
          code: 'COUPON_USER_LIMIT',
          message: 'You have already used this coupon the maximum number of times',
        });
      }
    }

    if (coupon.min_order_value && orderSubtotal < coupon.min_order_value) {
      throw new BadRequestException({
        code: 'COUPON_MIN_ORDER',
        message: `Minimum order amount of ₹${coupon.min_order_value} required for coupon ${coupon.code}`,
      });
    }

    if (coupon.usage_limit && coupon.usage_count >= coupon.usage_limit) {
      throw new BadRequestException({ code: 'COUPON_EXHAUSTED', message: 'Coupon usage limit has been reached' });
    }

    let discountAmount = 0;
    if (coupon.type === 'percentage') {
      discountAmount = Math.round((orderSubtotal * coupon.value) / 100);
      if (coupon.max_discount && discountAmount > coupon.max_discount) {
        discountAmount = coupon.max_discount;
      }
    } else {
      discountAmount = Math.min(coupon.value, orderSubtotal);
    }

    return {
      valid: true,
      code: coupon.code,
      type: coupon.type,
      value: coupon.value,
      discountAmount,
      finalSubtotal: Math.max(0, orderSubtotal - discountAmount),
    };
  }

  findAll() {
    return db.coupons;
  }

  create(data: any) {
    const rawMinOrder = data.minOrderValue ?? data.min_order_value;
    const rawUsageLimit = data.usageLimit ?? data.max_uses;
    const rawMaxDiscount = data.maxDiscount ?? data.max_discount;
    const rawPerUserLimit = data.perUserLimit ?? data.per_user_limit;

    const coupon = {
      id: uuidv4(),
      code: String(data.code || '').trim().toUpperCase(),
      type: data.type === 'fixed' ? 'fixed' : 'percentage',
      value: Number(data.value),
      min_order_value: rawMinOrder ? Number(rawMinOrder) : null,
      max_discount: rawMaxDiscount ? Number(rawMaxDiscount) : null,
      usage_limit: rawUsageLimit ? Number(rawUsageLimit) : null,
      per_user_limit: rawPerUserLimit ? Number(rawPerUserLimit) : null,
      usage_count: 0,
      starts_at: data.startsAt || data.starts_at || null,
      ends_at: data.endsAt || data.expires_at || null,
      is_active: true,
      reward_source: 'admin_promo',
      reward_label: 'Store Promotional Code',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    db.coupons.push(coupon);
    saveDb();
    return coupon;
  }

  toggleActive(id: string) {
    const coupon = db.coupons.find((c) => c.id === id);
    if (!coupon) throw new NotFoundException({ code: 'COUPON_NOT_FOUND', message: 'Coupon not found' });
    coupon.is_active = !coupon.is_active;
    coupon.updated_at = new Date().toISOString();
    saveDb();
    return coupon;
  }

  delete(id: string) {
    const index = db.coupons.findIndex((c) => c.id === id);
    if (index === -1) throw new NotFoundException({ code: 'COUPON_NOT_FOUND', message: 'Coupon not found' });
    db.coupons.splice(index, 1);
    saveDb();
    return { success: true, id };
  }
}


