import { Module } from '@nestjs/common';
import { AdminHomePageController, HomePageController } from './home-page.controller';
import { HomePageService } from './home-page.service';
@Module({ controllers: [HomePageController, AdminHomePageController], providers: [HomePageService] })
export class HomePageModule {}
