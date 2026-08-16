import {
  Controller,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { AdminGuard } from '../admin.guard';
import { AdminSocialPublicationsService } from './admin-social-publications.service';

@Controller('admin/social/publications')
@UseGuards(AdminGuard)
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class AdminSocialPublicationsController {
  constructor(
    private readonly adminSocialPublications: AdminSocialPublicationsService,
  ) {}
}
