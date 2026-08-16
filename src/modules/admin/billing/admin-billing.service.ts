import { Injectable } from '@nestjs/common';

import { PrismaService } from '../../../prisma/prisma.service';

@Injectable()
export class AdminBillingService {
  constructor(private readonly prisma: PrismaService) {}
}
