import { Body, Controller, Get, Patch, Put, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { HomePageService } from './home-page.service';
import { ReplaceHomePageDto, UpdateHomePageDto } from './dto/home-page.dto';

@Controller('home-page')
export class HomePageController { constructor(private readonly page: HomePageService) {} @Get() find() { return this.page.find(); } }
@UseGuards(JwtAuthGuard) @Controller('admin/home-page')
export class AdminHomePageController { constructor(private readonly page: HomePageService) {} @Get() find() { return this.page.find(); } @Put() replace(@Body() input: ReplaceHomePageDto) { return this.page.replace(input); } @Patch() update(@Body() input: UpdateHomePageDto) { return this.page.update(input); } }
