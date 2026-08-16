import {
  Controller,
  Get,
  Query,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { AdminGuard } from '../admin.guard';
import { AdminBillingService } from './admin-billing.service';
import { AdminBillingSubscriptionsQueryDto } from './dto/admin-billing-subscriptions-query.dto';

@Controller('admin/billing')
@UseGuards(AdminGuard)
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class AdminBillingController {
  constructor(private readonly adminBilling: AdminBillingService) {}

  @Get('subscriptions')
  listSubscriptions(@Query() query: AdminBillingSubscriptionsQueryDto) {
    return this.adminBilling.listSubscriptions(query);
  }
}
