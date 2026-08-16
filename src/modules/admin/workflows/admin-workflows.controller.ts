import {
  Controller,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { AdminGuard } from '../admin.guard';
import { AdminWorkflowsService } from './admin-workflows.service';

@Controller('admin/workflows')
@UseGuards(AdminGuard)
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class AdminWorkflowsController {
  constructor(private readonly adminWorkflows: AdminWorkflowsService) {}
}
