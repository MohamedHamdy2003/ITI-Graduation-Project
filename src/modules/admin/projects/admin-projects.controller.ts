import {
  Controller,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { AdminGuard } from '../admin.guard';
import { AdminProjectsService } from './admin-projects.service';

@Controller('admin/projects')
@UseGuards(AdminGuard)
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class AdminProjectsController {
  constructor(private readonly adminProjectsService: AdminProjectsService) {}
}
