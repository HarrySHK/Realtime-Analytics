import { Module, forwardRef } from '@nestjs/common';
import { AnalyticsWebSocketGateway } from './websocket.gateway';
import { EventsModule } from '../events/events.module';
import { AnalyticsModule } from '../analytics/analytics.module';

@Module({
  imports: [
    EventsModule, 
    forwardRef(() => AnalyticsModule)
  ],
  providers: [AnalyticsWebSocketGateway],
  exports: [AnalyticsWebSocketGateway],
})
export class WebSocketModule {}
