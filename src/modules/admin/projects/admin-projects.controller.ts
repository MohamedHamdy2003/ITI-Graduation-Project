import {
  Controller,
  Get,
  Query,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { AdminGuard } from '../admin.guard';
import { AdminProjectsService } from './admin-projects.service';
import { AdminProjectsQueryDto } from './dto/admin-projects-query.dto';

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

  @Get()
  list(@Query() query: AdminProjectsQueryDto) {
    return this.adminProjectsService.listProjects(query);
  }
}
