import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ApiMessage } from '../common/http/api-message.decorator';
import { CreatePracticeDto, UpdatePracticeDto } from './dto/practice.dto';
import { PracticesService } from './practices.service';

@Controller('practices')
export class PracticesController {
  constructor(private readonly practices: PracticesService) {}
  @Get() list() { return this.practices.list(); }
  @Get(':slug') find(@Param('slug') slug: string) { return this.practices.findBySlug(slug); }
}

@UseGuards(JwtAuthGuard)
@Controller('admin/practices')
export class AdminPracticesController {
  constructor(private readonly practices: PracticesService) {}
  @Get() list() { return this.practices.list(true); }
  @Post() @ApiMessage('Practice created.') create(@Body() input: CreatePracticeDto) { return this.practices.create(input); }
  @Patch(':id') @ApiMessage('Practice updated.') update(@Param('id', ParseUUIDPipe) id: string, @Body() input: UpdatePracticeDto) { return this.practices.update(id, input); }
  @Delete(':id') @ApiMessage('Practice deleted.') remove(@Param('id', ParseUUIDPipe) id: string) { return this.practices.remove(id); }
}
