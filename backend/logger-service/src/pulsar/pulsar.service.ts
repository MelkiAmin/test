import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';

@Injectable()
export class PulsarService implements OnModuleInit, OnModuleDestroy {
  private client: any;
  private producers: Map<string, any> = new Map();
  private consumers: Map<string, any> = new Map();

  async onModuleInit() {
    console.log('Pulsar service initialized');
  }

  async onModuleDestroy() {
    for (const producer of this.producers.values()) {
      await producer.close();
    }
    for (const consumer of this.consumers.values()) {
      await consumer.close();
    }
    if (this.client) {
      await this.client.close();
    }
  }

  async createProducer(topic: string) {
    if (!this.producers.has(topic)) {
      console.log(`Creating producer for topic: ${topic}`);
      this.producers.set(topic, { send: async (message: any) => console.log('Sent:', message) });
    }
    return this.producers.get(topic);
  }

  async createConsumer(topic: string, subscription: string) {
    const key = `${topic}-${subscription}`;
    if (!this.consumers.has(key)) {
      console.log(`Creating consumer for topic: ${topic}, subscription: ${subscription}`);
      this.consumers.set(key, { receive: async () => null });
    }
    return this.consumers.get(key);
  }

  async publishMessage(topic: string, message: any) {
    const producer = await this.createProducer(topic);
    await producer.send({
      data: Buffer.from(JSON.stringify(message)),
    });
  }
}