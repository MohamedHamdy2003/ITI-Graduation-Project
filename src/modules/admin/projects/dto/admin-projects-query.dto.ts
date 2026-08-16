import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, Max, Min } from 'class-validator';

export const ADMIN_PROJECT_SORT_FIELDS = [
  'name',
  'createdAt',
  'updatedAt',
] as const;

export type AdminProjectSortField = (typeof ADMIN_PROJECT_SORT_FIELDS)[number];

export const ADMIN_PROJECT_SORT_DIRECTIONS = ['ASC', 'DESC'] as const;

export type AdminProjectSortDirection =
  (typeof ADMIN_PROJECT_SORT_DIRECTIONS)[number];

export class AdminProjectsQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit: number = 20;

  @IsOptional()
  @IsIn(ADMIN_PROJECT_SORT_FIELDS)
  sortBy?: AdminProjectSortField;

  @IsOptional()
  @IsIn(ADMIN_PROJECT_SORT_DIRECTIONS)
  sortOrder?: AdminProjectSortDirection;
}
