import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Query,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { AdminGuard } from '../admin.guard';
import { AdminKnowledgeService } from './admin-knowledge.service';
import { AdminKnowledgeSourcesQueryDto } from './dto/admin-knowledge-sources-query.dto';
import { AdminKnowledgePagesQueryDto } from './dto/admin-knowledge-pages-query.dto';

@Controller('admin/knowledge')
@UseGuards(AdminGuard)
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class AdminKnowledgeController {
  constructor(
    private readonly adminKnowledge: AdminKnowledgeService,
  ) {}

  @Get('sources')
  listSources(@Query() query: AdminKnowledgeSourcesQueryDto) {
    return this.adminKnowledge.listSources(query);
  }

  @Get('sources/:id')
  getSource(@Param('id', ParseUUIDPipe) id: string) {
    return this.adminKnowledge.getSource(id);
  }

  @Get('pages')
  listPages(@Query() query: AdminKnowledgePagesQueryDto) {
    return this.adminKnowledge.listPages(query);
  }

  @Get('pages/:id')
  getPage(@Param('id', ParseUUIDPipe) id: string) {
    return this.adminKnowledge.getPage(id);
  }
}