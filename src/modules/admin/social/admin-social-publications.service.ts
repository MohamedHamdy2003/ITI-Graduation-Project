import { Injectable } from '@nestjs/common';

import { PrismaService } from '../../../prisma/prisma.service';
import { SocialPublicationsService } from '../../social/social-publications.service';

@Injectable()
export class AdminSocialPublicationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly publications: SocialPublicationsService,
  ) {}
}
