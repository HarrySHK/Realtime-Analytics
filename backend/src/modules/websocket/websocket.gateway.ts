import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Injectable, Logger, Inject, forwardRef } from '@nestjs/common';
import { EventsService } from '../events/events.service';
import { RealTimeAnalyticsService } from '../analytics/real-time-analytics.service';

@Injectable()
@WebSocketGateway({
  cors: {
    origin: ['http://localhost:3001', 'http://localhost:3000'],
    credentials: true,
  },
})
export class AnalyticsWebSocketGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(AnalyticsWebSocketGateway.name);
  private connectedClients = new Set<string>();

  constructor(
    private eventsService: EventsService,
    @Inject(forwardRef(() => RealTimeAnalyticsService))
    private realTimeAnalyticsService: RealTimeAnalyticsService,
  ) {}

  handleConnection(client: Socket) {
    this.connectedClients.add(client.id);
    this.logger.log(`Client connected: ${client.id}`);
    
    // Send initial analytics data
    this.sendAnalyticsUpdate();
  }

  handleDisconnect(client: Socket) {
    this.connectedClients.delete(client.id);
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('join_analytics')
  handleJoinAnalytics(@ConnectedSocket() client: Socket) {
    this.logger.log(`Client ${client.id} joined analytics room`);
    client.join('analytics');
    
    // Send current analytics data
    this.sendAnalyticsUpdate();
  }

  @SubscribeMessage('request_analytics')
  handleRequestAnalytics(@ConnectedSocket() client: Socket) {
    this.logger.log(`Client ${client.id} requested analytics`);
    this.sendAnalyticsUpdate();
  }

  // Broadcast analytics updates to all connected clients
  sendAnalyticsUpdate() {
    try {
      const analytics = this.realTimeAnalyticsService.getRealTimeAnalytics();
      const liveMetrics = this.realTimeAnalyticsService.getLiveMetrics();
      
      this.server.to('analytics').emit('analytics_update', {
        type: 'analytics_update',
        data: analytics,
        timestamp: new Date().toISOString(),
      });

      this.server.to('analytics').emit('live_metrics', {
        type: 'live_metrics',
        data: liveMetrics,
        timestamp: new Date().toISOString(),
      });

      this.logger.log('📊 Analytics data broadcasted to clients');
    } catch (error) {
      this.logger.error('Error broadcasting analytics:', error);
    }
  }

  // Broadcast order events
  broadcastOrderCreated(orderData: any) {
    this.server.to('analytics').emit('order_created', {
      type: 'order_created',
      data: orderData,
      timestamp: new Date().toISOString(),
    });
    this.logger.log('📦 Order created event broadcasted');
  }

  broadcastOrderStatusChanged(orderData: any) {
    this.server.to('analytics').emit('order_status_changed', {
      type: 'order_status_changed',
      data: orderData,
      timestamp: new Date().toISOString(),
    });
    this.logger.log('🔄 Order status changed event broadcasted');
  }

  broadcastDeliveryCompleted(deliveryData: any) {
    this.server.to('analytics').emit('delivery_completed', {
      type: 'delivery_completed',
      data: deliveryData,
      timestamp: new Date().toISOString(),
    });
    this.logger.log('✅ Delivery completed event broadcasted');
  }

  // Get connected clients count
  getConnectedClientsCount(): number {
    return this.connectedClients.size;
  }

  // Send test message
  @SubscribeMessage('test_message')
  handleTestMessage(@MessageBody() data: any, @ConnectedSocket() client: Socket) {
    this.logger.log(`Test message from ${client.id}:`, data);
    client.emit('test_response', {
      message: 'Test message received!',
      timestamp: new Date().toISOString(),
    });
  }
}
