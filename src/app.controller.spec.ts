import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('root', () => {
    it('should return an online status', () => {
      const status = appController.getStatus();

      expect(status.app).toBe('Softvana Orbit');
      expect(status.status).toBe('online');
      expect(status.timestamp).toBeTruthy();
    });
  });
});
