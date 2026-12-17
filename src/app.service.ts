import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getStatus() {
    return {
      app: 'Softvana Orbit',
      status: 'online',
      timestamp: new Date().toISOString(),
    };
  }
}
