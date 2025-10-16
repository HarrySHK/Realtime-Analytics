import { useEffect, useState, useRef } from 'react';
import { io, Socket } from 'socket.io-client';

interface WebSocketData {
  type: string;
  data: unknown;
  timestamp: string;
}

export const useWebSocket = (url: string) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [analyticsData, setAnalyticsData] = useState<unknown>(null);
  const [liveMetrics, setLiveMetrics] = useState<unknown>(null);
  const [orderEvents, setOrderEvents] = useState<unknown[]>([]);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const newSocket = io(url, {
      transports: ['websocket', 'polling'],
      timeout: 20000,
      forceNew: true,
    });

    newSocket.on('connect', () => {
      console.log('🔌 WebSocket connected');
      setIsConnected(true);
      setSocket(newSocket);
      
      // Join analytics room
      newSocket.emit('join_analytics');
      newSocket.emit('request_analytics');
    });

    newSocket.on('disconnect', () => {
      console.log('🔌 WebSocket disconnected');
      setIsConnected(false);
    });

    newSocket.on('connect_error', (error) => {
      console.error('🔌 WebSocket connection error:', error);
      setIsConnected(false);
      
      // Auto-reconnect after 5 seconds
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      reconnectTimeoutRef.current = setTimeout(() => {
        console.log('🔄 Attempting to reconnect...');
        newSocket.connect();
      }, 5000);
    });

    // Listen for analytics updates
    newSocket.on('analytics_update', (data: WebSocketData) => {
      console.log('📊 Received analytics update:', data);
      setAnalyticsData(data.data);
    });

    // Listen for live metrics
    newSocket.on('live_metrics', (data: WebSocketData) => {
      console.log('📈 Received live metrics:', data);
      setLiveMetrics(data.data);
    });

    // Listen for order events
    newSocket.on('order_created', (data: WebSocketData) => {
      console.log('📦 Order created:', data);
      setOrderEvents(prev => [data, ...prev.slice(0, 9)]); // Keep last 10 events
    });

    newSocket.on('order_status_changed', (data: WebSocketData) => {
      console.log('🔄 Order status changed:', data);
      setOrderEvents(prev => [data, ...prev.slice(0, 9)]);
    });

    newSocket.on('delivery_completed', (data: WebSocketData) => {
      console.log('✅ Delivery completed:', data);
      setOrderEvents(prev => [data, ...prev.slice(0, 9)]);
    });

    // Test message handler
    newSocket.on('test_response', (data: unknown) => {
      console.log('🧪 Test response:', data);
    });

    setSocket(newSocket);

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      newSocket.close();
    };
  }, [url]);

  const sendTestMessage = () => {
    if (socket) {
      socket.emit('test_message', { message: 'Hello from frontend!' });
    }
  };

  const requestAnalytics = () => {
    if (socket) {
      socket.emit('request_analytics');
    }
  };

  return {
    socket,
    isConnected,
    analyticsData,
    liveMetrics,
    orderEvents,
    sendTestMessage,
    requestAnalytics,
  };
};
