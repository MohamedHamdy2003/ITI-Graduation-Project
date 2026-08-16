import type {
  WorkflowAccountingStatus,
  WorkflowExecutionKind,
  WorkflowRunStatus,
} from '@prisma/client';

/** Owning user reference on workflow responses. */
export interface AdminWorkflowUserRef {
  id: string;
  name: string;
  email: string;
}

/** Owning project reference on workflow responses. */
export interface AdminWorkflowProjectRef {
  id: string;
  name: string;
}

/** Owning campaign reference on workflow responses. */
export interface AdminWorkflowCampaignRef {
  id: string;
  name: string;
}

/** One row of the admin workflow execution listing. */
export interface AdminWorkflowExecutionListItem {
  id: string;
  mastraRunId: string;
  workflowId: string;
  kind: WorkflowExecutionKind;
  status: WorkflowRunStatus;
  accountingStatus: WorkflowAccountingStatus;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  estimatedCostUsd: number | null;
  costUnit: string | null;
  agentCount: number;
  startedAt: Date | null;
  finishedAt: Date | null;
  durationMs: number | null;
  createdAt: Date;
  user: AdminWorkflowUserRef | null;
  project: AdminWorkflowProjectRef | null;
  campaign: AdminWorkflowCampaignRef | null;
}
/** Full workflow execution view: metadata, refs, persisted input/output. */
export interface AdminWorkflowExecutionDetail extends AdminWorkflowExecutionListItem {
  strategyId: string | null;
  contentRunId: string | null;
  /** Workflow input persisted on the parent strategy/content run. */
  workflowInput: unknown;
  /** Final workflow output, present once the run is READY. */
  workflowOutput: unknown;
  suspendPayload: unknown;
  usageCollectedAt: Date | null;
  updatedAt: Date;
}
