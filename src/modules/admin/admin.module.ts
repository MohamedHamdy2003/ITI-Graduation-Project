import { Module } from '@nestjs/common';

import { PrismaModule } from '../../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { AdminGuard } from './admin.guard';
import { AdminDashboardController } from './dashboard/admin-dashboard.controller';
import { AdminDashboardService } from './dashboard/admin-dashboard.service';
import { AdminProjectsController } from './projects/admin-projects.controller';
import { AdminProjectsService } from './projects/admin-projects.service';
import { AuthService } from '../auth/auth.service';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [
    AdminController,
    AdminDashboardController,
    AdminProjectsController,
  ],
  providers: [
    AdminService,
    AdminDashboardService,
    AdminProjectsService,
    {
      provide: AdminGuard,
      useFactory: (authService: AuthService) => new AdminGuard(authService),
      inject: [AuthService],
    },
  ],
  exports: [
    AdminService,
    AdminDashboardService,
    AdminProjectsService,
    AdminGuard,
  ],
})
export class AdminModule {}
