import { Injectable } from '@nestjs/common';
import {
  WorkflowAccountingStatus,
  type Prisma,
  type WorkflowExecution,
} from '@prisma/client';

import { PrismaService } from '../../../prisma/prisma.service';
import { WorkflowAccountingService } from '../../workflow-accounting/workflow-accounting.service';
import { AdminWorkflowExecutionsQueryDto } from './dto/admin-workflow-executions-query.dto';
import type {
  AdminWorkflowCampaignRef,
  AdminWorkflowExecutionListItem,
  AdminWorkflowProjectRef,
  AdminWorkflowUserRef,
} from './types/admin-workflows.types';

/** A workflow execution row plus the campaign/project/user it links to. */
type WorkflowExecutionWithRefs = WorkflowExecution & {
  strategy: WorkflowStrategyRef | null;
  contentRun: WorkflowContentRunRef | null;
};

interface WorkflowStrategyRef {
  campaign: WorkflowCampaignRef;
}

interface WorkflowContentRunRef {
  campaign: WorkflowCampaignRef;
}

interface WorkflowCampaignRef {
  id: string;
  name: string;
  project: WorkflowProjectRef;
}

interface WorkflowProjectRef {
  id: string;
  name: string;
  user: WorkflowUserRef;
}

interface WorkflowUserRef {
  id: string;
  name: string;
  email: string;
}

@Injectable()
export class AdminWorkflowsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly accounting: WorkflowAccountingService,
  ) {}

  async listExecutions(query: AdminWorkflowExecutionsQueryDto) {
    const { page = 1, limit = 20, sortBy, sortOrder } = query;

    const where: Prisma.WorkflowExecutionWhereInput = {};

    const orderBy: Prisma.WorkflowExecutionOrderByWithRelationInput = sortBy
      ? { [sortBy]: sortOrder === 'DESC' ? 'desc' : 'asc' }
      : { createdAt: 'desc' };

    const [items, total] = await Promise.all([
      this.prisma.workflowExecution.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        select: {
          ...this.executionSelect,
          strategy: {
            select: {
              campaign: {
                select: {
                  id: true,
                  name: true,
                  project: {
                    select: {
                      id: true,
                      name: true,
                      user: { select: { id: true, name: true, email: true } },
                    },
                  },
                },
              },
            },
          },
          contentRun: {
            select: {
              campaign: {
                select: {
                  id: true,
                  name: true,
                  project: {
                    select: {
                      id: true,
                      name: true,
                      user: { select: { id: true, name: true, email: true } },
                    },
                  },
                },
              },
            },
          },
        },
      }),
      this.prisma.workflowExecution.count({ where }),
    ]);

    return {
      data: items.map((item): AdminWorkflowExecutionListItem =>
        this.presentListItem(item as WorkflowExecutionWithRefs),
      ),
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  protected executionSelect = {
    id: true,
    mastraRunId: true,
    workflowId: true,
    kind: true,
    status: true,
    accountingStatus: true,
    inputTokens: true,
    outputTokens: true,
    totalTokens: true,
    estimatedCost: true,
    costUnit: true,
    modelBreakdown: true,
    startedAt: true,
    finishedAt: true,
    createdAt: true,
    updatedAt: true,
    usageCollectedAt: true,
  } satisfies Prisma.WorkflowExecutionSelect;

  protected presentListItem(
    execution: WorkflowExecutionWithRefs,
  ): AdminWorkflowExecutionListItem {
    const { campaign, project, user } = this.resolveRefs(execution);
    return {
      id: execution.id,
      mastraRunId: execution.mastraRunId,
      workflowId: execution.workflowId,
      kind: execution.kind,
      status: execution.status,
      accountingStatus: execution.accountingStatus,
      inputTokens: execution.inputTokens,
      outputTokens: execution.outputTokens,
      totalTokens: execution.totalTokens,
      estimatedCostUsd: toCostUsd(execution),
      costUnit: execution.costUnit,
      agentCount: modelBreakdownLength(execution.modelBreakdown),
      startedAt: execution.startedAt,
      finishedAt: execution.finishedAt,
      durationMs: toDurationMs(execution.startedAt, execution.finishedAt),
      createdAt: execution.createdAt,
      campaign,
      project,
      user,
    };
  }

  protected resolveRefs(execution: WorkflowExecutionWithRefs): {
    campaign: AdminWorkflowCampaignRef | null;
    project: AdminWorkflowProjectRef | null;
    user: AdminWorkflowUserRef | null;
  } {
    const parent = execution.strategy ?? execution.contentRun;
    const campaign = parent?.campaign ?? null;
    const project = campaign?.project ?? null;
    return {
      campaign: campaign ? { id: campaign.id, name: campaign.name } : null,
      project: project ? { id: project.id, name: project.name } : null,
      user: project?.user
        ? {
            id: project.user.id,
            name: project.user.name,
            email: project.user.email,
          }
        : null,
    };
  }
}

/** USD cost when accounting is READY and priced in USD, else null. */
export function toCostUsd(execution: {
  accountingStatus: WorkflowAccountingStatus;
  costUnit: string | null;
  estimatedCost: Prisma.Decimal | null;
}): number | null {
  if (
    execution.accountingStatus !== WorkflowAccountingStatus.READY ||
    execution.costUnit !== 'USD' ||
    execution.estimatedCost == null
  ) {
    return null;
  }
  return Number(execution.estimatedCost);
}

/** Wall-clock duration in milliseconds, or null while the run is unfinished. */
export function toDurationMs(
  startedAt: Date | null,
  finishedAt: Date | null,
): number | null {
  if (!startedAt || !finishedAt) return null;
  return finishedAt.getTime() - startedAt.getTime();
}

/** Number of per-model usage entries persisted in the breakdown. */
export function modelBreakdownLength(
  breakdown: Prisma.JsonValue | null,
): number {
  return Array.isArray(breakdown) ? breakdown.length : 0;
}
