import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';

import { PrismaService } from '../../../prisma/prisma.service';
import { CampaignsService } from '../../campaigns/campaigns.service';
import { AdminCampaignsQueryDto } from './dto/admin-campaigns-query.dto';
import type { AdminCampaignListItem } from './types/admin-campaigns.types';

@Injectable()
export class AdminCampaignsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly campaigns: CampaignsService,
  ) {}

  async listCampaigns(query: AdminCampaignsQueryDto) {
    const { page = 1, limit = 20, sortBy, sortOrder } = query;

    const where: Prisma.CampaignWhereInput = {};

    const orderBy: Prisma.CampaignOrderByWithRelationInput = sortBy
      ? { [sortBy]: sortOrder === 'DESC' ? 'desc' : 'asc' }
      : { createdAt: 'desc' };

    const [items, total] = await Promise.all([
      this.prisma.campaign.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          name: true,
          description: true,
          status: true,
          startDate: true,
          endDate: true,
          publishedAt: true,
          createdAt: true,
          updatedAt: true,
          project: { select: { id: true, name: true } },
          _count: {
            select: { contents: true, strategies: true, contentRuns: true },
          },
        },
      }),
      this.prisma.campaign.count({ where }),
    ]);

    return {
      data: items.map(
        ({ project, _count, ...campaign }): AdminCampaignListItem => ({
          ...campaign,
          project,
          contentCount: _count.contents,
          strategyCount: _count.strategies,
          contentRunCount: _count.contentRuns,
        }),
      ),
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }
}
