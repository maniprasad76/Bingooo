import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { HealthModule } from './health/health.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { RolesModule } from './roles/roles.module';
import { ProductsModule } from './products/products.module';
import { CategoriesModule } from './categories/categories.module';
import { CollectionsModule } from './collections/collections.module';
import { InventoryModule } from './inventory/inventory.module';
import { CartModule } from './cart/cart.module';
import { WishlistModule } from './wishlist/wishlist.module';
import { CustomizationsModule } from './customizations/customizations.module';
import { MediaModule } from './media/media.module';
import { CheckoutModule } from './checkout/checkout.module';
import { PaymentsModule } from './payments/payments.module';
import { OrdersModule } from './orders/orders.module';
import { ShippingModule } from './shipping/shipping.module';
import { CouponsModule } from './coupons/coupons.module';
import { ReviewsModule } from './reviews/reviews.module';
import { NotificationsModule } from './notifications/notifications.module';
import { ReturnsModule } from './returns/returns.module';
import { RewardsModule } from './rewards/rewards.module';
import { AdminModule } from './admin/admin.module';
import { AuditModule } from './audit/audit.module';
import { BannersModule } from './banners/banners.module';
import { EmailModule } from './email/email.module';
import { AppRecordsShutdown } from './common/database/app-records.service';
import { StoreShutdown } from './common/database/store';
import { BackupScheduler } from './common/services/backup.service';

import { AppController } from './app.controller';

@Module({
  controllers: [AppController],
  imports: [
    // ── Config ──
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../../.env'],
    }),

    // ── Rate Limiting (DoS & Brute Force Defense) ──
    ThrottlerModule.forRoot([
      {
        name: 'burst',
        ttl: 10000,
        limit: 25,
      },
      {
        name: 'default',
        ttl: 60000,
        limit: 100,
      },
    ]),

    // ── Core ──
    EmailModule, // @Global: EmailService is injectable everywhere
    HealthModule,
    AuthModule,
    UsersModule,
    RolesModule,

    // ── Catalog ──
    ProductsModule,
    CategoriesModule,
    CollectionsModule,
    InventoryModule,

    // ── Commerce ──
    CartModule,
    WishlistModule,
    CheckoutModule,
    PaymentsModule,
    OrdersModule,
    ShippingModule,
    CouponsModule,
    ReturnsModule,

    // ── Customization ──
    CustomizationsModule,
    MediaModule,

    // ── Engagement ──
    ReviewsModule,
    NotificationsModule,
    RewardsModule,

    // ── Admin ──
    AdminModule,
    AuditModule,
    BannersModule,
  ],
  providers: [
    AppRecordsShutdown,
    StoreShutdown,
    BackupScheduler,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}

