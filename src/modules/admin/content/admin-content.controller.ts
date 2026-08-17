import {
  Controller,
  Get,
  Query,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { AdminGuard } from '../admin.guard';
import { AdminContentService } from './admin-content.service';
import { AdminContentQueryDto } from './dto/admin-content-query.dto';

@Controller('admin/contents')
@UseGuards(AdminGuard)
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class AdminContentController {
  constructor(private readonly adminContent: AdminContentService) {}

  @Get()
  list(@Query() query: AdminContentQueryDto) {
    return this.adminContent.listContents(query);
  }
}
