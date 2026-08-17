import { Injectable } from '@nestjs/common';

import { PrismaService } from '../../../prisma/prisma.service';

@Injectable()
export class AdminStrategyService {
  constructor(private readonly prisma: PrismaService) {}
}
