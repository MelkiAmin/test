import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';

@Injectable()
export class PulsarService implements OnModuleInit, OnModuleDestroy {
  private client: any;
  private producers: Map<string, any> = new Map();
  private consumers: Map<string, any> = new Map();

  async onModuleInit() {
    // Initialize Pulsar client
    console.log('Pulsar service initialized');
  }

  async onModuleDestroy() {
    // Close all producers and consumers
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
      // Create producer for topic
      console.log(`Creating producer for topic: ${topic}`);
      // Mock producer for now
      this.producers.set(topic, { send: async (message: any) => console.log('Sent:', message) });
    }
    return this.producers.get(topic);
  }

  async createConsumer(topic: string, subscription: string) {
    const key = `${topic}-${subscription}`;
    if (!this.consumers.has(key)) {
      // Create consumer for topic
      console.log(`Creating consumer for topic: ${topic}, subscription: ${subscription}`);
      // Mock consumer for now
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