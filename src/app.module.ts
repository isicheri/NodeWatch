import { Module } from '@nestjs/common';
import { MonitoringController } from './modules/monitoring/monitoring.controller';
import { MonitoringService } from './modules/monitoring/monitoring.service';


@Module({
  imports: [],
  controllers: [MonitoringController],
  providers: [MonitoringService],
})
export class AppModule {}
