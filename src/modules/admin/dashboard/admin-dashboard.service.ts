import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { DashboardQueryDto } from './dto/dashboard-query.dto';
import {
  DashboardOverview,
  ProjectStats,
  UserStats,
} from './types/dashboard.types';

/** Default window (days) used for windowed metrics when no range is given. */
const DEFAULT_WINDOW_DAYS = 30;

@Injectable()
export class AdminDashboardService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Resolves the effective date window for windowed metrics.
   *
   * - Neither bound given: the last {@link DEFAULT_WINDOW_DAYS} days.
   * - Only `from` given: `to` is now.
   * - Only `to` given: `from` is 30 days before `to`.
   * - Both given: used as-is after validating `from <= to`.
   */
  private resolveRange(query: DashboardQueryDto): { from: Date; to: Date } {
    const now = new Date();
    const msPerDay = 24 * 60 * 60 * 1000;

    let from: Date;
    let to: Date;

    if (query.from && query.to) {
      from = new Date(query.from);
      to = new Date(query.to);
    } else if (query.from) {
      from = new Date(query.from);
      to = now;
    } else if (query.to) {
      to = new Date(query.to);
      from = new Date(to.getTime() - DEFAULT_WINDOW_DAYS * msPerDay);
    } else {
      to = now;
      from = new Date(now.getTime() - DEFAULT_WINDOW_DAYS * msPerDay);
    }

    if (from > to) {
      throw new BadRequestException(
        'Query parameter `from` must not be later than `to`',
      );
    }

    return { from, to };
  }

  async getOverview(
    query: DashboardQueryDto,
  ): Promise<Partial<DashboardOverview>> {
    const { from, to } = this.resolveRange(query);

    return {
      range: { from: from.toISOString(), to: to.toISOString() },
      users: await this.getUserStats(from, to),
      projects: await this.getProjectStats(from, to),
    };
  }

  /**
   * User statistics. `new` counts registrations inside the window; every other
   * metric is an all-time count. The schema has no activity/last-seen column,
   * so "active users" cannot be derived and is intentionally not exposed.
   */
  private async getUserStats(from: Date, to: Date): Promise<UserStats> {
    const [total, newUsers, verified, unverified, roleGroups] =
      await Promise.all([
        this.prisma.user.count(),
        this.prisma.user.count({ where: { createdAt: { gte: from, lte: to } } }),
        this.prisma.user.count({ where: { emailVerified: true } }),
        this.prisma.user.count({ where: { emailVerified: false } }),
        this.prisma.user.groupBy({
          by: ['role'],
          _count: { _all: true },
        }),
      ]);

    return {
      total,
      new: newUsers,
      verified,
      unverified,
      byRole: roleGroups.map((group) => ({
        role: group.role,
        count: group._count._all,
      })),
    };
  }

  /**
   * Project statistics. `recent` counts projects created inside the window;
   * `total` and `byStatus` are all-time.
   */
  private async getProjectStats(from: Date, to: Date): Promise<ProjectStats> {
    const [total, recent, statusGroups] = await Promise.all([
      this.prisma.project.count(),
      this.prisma.project.count({
        where: { createdAt: { gte: from, lte: to } },
      }),
      this.prisma.project.groupBy({
        by: ['status'],
        _count: { _all: true },
      }),
    ]);

    return {
      total,
      recent,
      byStatus: statusGroups.map((group) => ({
        status: group.status,
        count: group._count._all,
      })),
    };
  }
}