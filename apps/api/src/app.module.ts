import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { createRateLimits } from './common/guards/rate-limits.js';
import { UserThrottlerGuard } from './common/guards/user-throttler.guard.js';
import { ArchitectureModule } from './modules/architecture/architecture.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { CatalogModule } from './modules/catalog/catalog.module.js';
import { SimulationModule } from './modules/simulation/simulation.module.js';
import { ValidationModule } from './modules/validation/validation.module.js';
import { PrismaModule } from './prisma/prisma.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot(createRateLimits()),
    PrismaModule,
    AuthModule,
    ArchitectureModule,
    ValidationModule,
    CatalogModule,
    SimulationModule,
  ],
  controllers: [AppController],
  providers: [AppService, { provide: APP_GUARD, useClass: UserThrottlerGuard }],
})
export class AppModule {}
