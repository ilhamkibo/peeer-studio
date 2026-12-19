import { Module } from '@nestjs/common';
import { AdminPracticesController, PracticesController } from './practices.controller';
import { PracticesService } from './practices.service';

@Module({ controllers: [PracticesController, AdminPracticesController], providers: [PracticesService] })
export class PracticesModule {}
