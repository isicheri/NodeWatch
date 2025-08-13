import { Controller, Get,Res } from "@nestjs/common";
import { Response } from "express";
import { MonitoringService } from "./monitoring.service";


@Controller()
export class MonitoringController {

constructor(
    private readonly monitoringService:MonitoringService
) {}

    @Get("/status")
    getStatus() {
     return this.monitoringService.getStatus();
    }


    @Get('/metrics')
  async metrics(@Res() res: Response) {
    await this.monitoringService.updateMetrics();
    res.set('Content-Type', this.monitoringService['register'].contentType);
    res.end(await this.monitoringService.getMetrics());
  }

  

}