import { Injectable } from "@nestjs/common";
import * as os from "os";
import * as client from "prom-client";
import {Connection,clusterApiUrl} from "@solana/web3.js";
import { connected } from "process";



@Injectable()
export class MonitoringService {

    private readonly register: client.Registry;
    private readonly solanaConnection: Connection;

    private readonly solanaLatency: client.Gauge<string>;
  private readonly solanaSlot: client.Gauge<string>;
  private readonly solanaConnected: client.Gauge<string>;

    constructor() {
        this.register = new client.Registry();
        client.collectDefaultMetrics({register: this.register});

        this.solanaConnection = new Connection(clusterApiUrl("devnet"),"confirmed");

          this.solanaLatency = new client.Gauge({
      name: 'solana_latency_ms',
      help: 'Solana RPC latency in milliseconds',
      registers: [this.register],
    });

    this.solanaSlot = new client.Gauge({
      name: 'solana_latest_slot',
      help: 'Latest Solana slot number',
      registers: [this.register],
    });

    this.solanaConnected = new client.Gauge({
      name: 'solana_connected',
      help: '1 if connected to Solana RPC, 0 otherwise',
      registers: [this.register],
    });

    }


      async updateMetrics() {
    const startTime = Date.now();
    try {
      const slot = await this.solanaConnection.getSlot();
      this.solanaSlot.set(slot);
      this.solanaLatency.set(Date.now() - startTime);
      this.solanaConnected.set(1);
    } catch (err) {
      this.solanaConnected.set(0);
    }
  }

   async getStatus() {
 const systemStatus =  {
      service: 'NodeWatch',
      uptime: process.uptime(),
      cpuLoad: os.loadavg(),
      memoryUsage: process.memoryUsage(),
      timestamp: new Date(),
    };

    let blockStatus;
    let startTime = Date.now();
      
    try {
        const slot = await this.solanaConnection.getSlot();
        blockStatus = {
            connected: true,
            latestSlot: slot,
            latencyMs: Date.now() - startTime
        }
    } catch (error) {
        blockStatus = {
            connected: false,
            error: error.message
        }
    }

  return {
    ...systemStatus,
    blockChain: blockStatus
  }

    }

    getMetrics() {
        return this.register.metrics();
    }

}