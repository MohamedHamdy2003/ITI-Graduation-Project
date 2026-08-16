import { Injectable } from '@nestjs/common';

import { PrismaService } from '../../../prisma/prisma.service';
import { WorkflowAccountingService } from '../../workflow-accounting/workflow-accounting.service';

@Injectable()
export class AdminWorkflowsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly accounting: WorkflowAccountingService,
  ) {}
}
