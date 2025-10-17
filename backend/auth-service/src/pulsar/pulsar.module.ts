import { Module, Global } from '@nestjs/common';
import { PulsarService } from './pulsar.service';

@Global()
@Module({
  providers: [PulsarService],
  exports: [PulsarService],
})
export class PulsarModule {}