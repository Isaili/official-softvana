import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ContactController } from './contact.controller.js';

@Module({
  controllers: [AppController, ContactController],
  providers: [AppService],
})
export class AppModule {}
