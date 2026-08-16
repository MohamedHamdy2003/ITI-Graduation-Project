import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';

import { PrismaService } from '../../../prisma/prisma.service';
import { AdminProjectsQueryDto } from './dto/admin-projects-query.dto';
import { AdminProjectListItem } from './types/admin-projects.types';

@Injectable()
export class AdminProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  async listProjects(query: AdminProjectsQueryDto) {
    const {
      page = 1,
      limit = 20,
      sortBy,
      sortOrder,
      search,
      status,
      ownerId,
    } = query;

    const where: Prisma.ProjectWhereInput = {};
    const normalizedSearch = search?.trim();
    if (normalizedSearch) {
      where.OR = [
        { name: { contains: normalizedSearch, mode: 'insensitive' } },
        { user: { name: { contains: normalizedSearch, mode: 'insensitive' } } },
        {
          user: { email: { contains: normalizedSearch, mode: 'insensitive' } },
        },
      ];
    }
    if (status) where.status = status;
    if (ownerId) where.userId = ownerId;

    const orderBy: Prisma.ProjectOrderByWithRelationInput = sortBy
      ? { [sortBy]: sortOrder === 'DESC' ? 'desc' : 'asc' }
      : { createdAt: 'desc' };

    const [items, total] = await Promise.all([
      this.prisma.project.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          name: true,
          description: true,
          status: true,
          archivedAt: true,
          createdAt: true,
          updatedAt: true,
          user: { select: { id: true, name: true, email: true } },
          _count: { select: { campaigns: true, knowledgeSources: true } },
        },
      }),
      this.prisma.project.count({ where }),
    ]);

    return {
      data: items.map(({ user, _count, ...project }): AdminProjectListItem => ({
        ...project,
        owner: user,
        campaignCount: _count.campaigns,
        knowledgeSourceCount: _count.knowledgeSources,
      })),
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }
}
