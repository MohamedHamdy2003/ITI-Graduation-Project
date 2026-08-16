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
import { AdminCampaignsService } from './admin-campaigns.service';
import { AdminCampaignsQueryDto } from './dto/admin-campaigns-query.dto';

@Controller('admin/campaigns')
@UseGuards(AdminGuard)
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class AdminCampaignsController {
  constructor(private readonly adminCampaigns: AdminCampaignsService) {}

  @Get()
  list(@Query() query: AdminCampaignsQueryDto) {
    return this.adminCampaigns.listCampaigns(query);
  }

  @Get(':id')
  get(@Param('id', ParseUUIDPipe) id: string) {
    return this.adminCampaigns.getCampaign(id);
  }
}
