import { BadRequestException, Injectable } from '@nestjs/common';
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
    const {
      page = 1,
      limit = 20,
      sortBy,
      sortOrder,
      search,
      status,
      projectId,
      from,
      to,
    } = query;

    if (from && to && new Date(from) > new Date(to)) {
      throw new BadRequestException(
        'Query parameter `from` must not be later than `to`',
      );
    }

    const where: Prisma.CampaignWhereInput = {};
    const normalizedSearch = search?.trim();
    if (normalizedSearch) {
      where.OR = [
        { name: { contains: normalizedSearch, mode: 'insensitive' } },
        { description: { contains: normalizedSearch, mode: 'insensitive' } },
        { objective: { contains: normalizedSearch, mode: 'insensitive' } },
        {
          project: {
            name: { contains: normalizedSearch, mode: 'insensitive' },
          },
        },
      ];
    }
    if (status) where.status = status;
    if (projectId) where.projectId = projectId;
    if (from || to) {
      where.createdAt = {};
      if (from) where.createdAt.gte = new Date(from);
      if (to) where.createdAt.lte = new Date(to);
    }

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
