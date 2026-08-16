import { Module } from '@nestjs/common';

import { PrismaModule } from '../../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';
import { KnowledgeModule } from '../knowledge/knowledge.module';
import { CampaignsModule } from '../campaigns/campaigns.module';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { AdminGuard } from './admin.guard';
import { AdminDashboardController } from './dashboard/admin-dashboard.controller';
import { AdminDashboardService } from './dashboard/admin-dashboard.service';
import { AdminProjectsController } from './projects/admin-projects.controller';
import { AdminProjectsService } from './projects/admin-projects.service';
import { AdminKnowledgeController } from './knowledge/admin-knowledge.controller';
import { AdminKnowledgeService } from './knowledge/admin-knowledge.service';
import { AdminCampaignsController } from './campaigns/admin-campaigns.controller';
import { AdminCampaignsService } from './campaigns/admin-campaigns.service';
import { AuthService } from '../auth/auth.service';

@Module({
  imports: [PrismaModule, AuthModule, KnowledgeModule, CampaignsModule],
  controllers: [
    AdminController,
    AdminDashboardController,
    AdminProjectsController,
    AdminKnowledgeController,
    AdminCampaignsController,
  ],
  providers: [
    AdminService,
    AdminDashboardService,
    AdminProjectsService,
    AdminKnowledgeService,
    AdminCampaignsService,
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
    AdminKnowledgeService,
    AdminCampaignsService,
    AdminGuard,
  ],
})
export class AdminModule {}
