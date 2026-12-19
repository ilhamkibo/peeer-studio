import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ApiMessage } from '../common/http/api-message.decorator';
import { CreateProjectDto, UpdateProjectDto } from './dto/project.dto';
import { ProjectsService } from './projects.service';

@Controller('projects')
export class ProjectsController {
  constructor(private readonly projects: ProjectsService) {}
  @Get() list() { return this.projects.list(); }
  @Get(':slug') find(@Param('slug') slug: string) { return this.projects.findBySlug(slug); }
}

@UseGuards(JwtAuthGuard)
@Controller('admin/projects')
export class AdminProjectsController {
  constructor(private readonly projects: ProjectsService) {}
  @Get() list() { return this.projects.list(true); }
  @Get(':slug') find(@Param('slug') slug: string) { return this.projects.findBySlug(slug, true); }
  @Post() @ApiMessage('Project created.') create(@Body() input: CreateProjectDto) { return this.projects.create(input); }
  @Patch(':id') @ApiMessage('Project updated.') update(@Param('id', ParseUUIDPipe) id: string, @Body() input: UpdateProjectDto) { return this.projects.update(id, input); }
  @Delete(':id') @ApiMessage('Project deleted.') remove(@Param('id', ParseUUIDPipe) id: string) { return this.projects.remove(id); }
}
