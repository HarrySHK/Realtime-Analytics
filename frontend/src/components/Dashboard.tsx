'use client';

import { useState, useEffect } from 'react';
import { SystemWideAnalytics } from '@/types';
import { analyticsApi } from '@/services/api';
import { useWebSocket } from '@/hooks/useWebSocket';
import { 
  ChartBarIcon, 
  ClockIcon, 
  TruckIcon, 
  ShoppingBagIcon 
} from '@heroicons/react/24/outline';
import AnalyticsChart from './AnalyticsChart';
import OrdersTable from './OrdersTable';
// import PopularDishesCard from './PopularDishesCard';

export default function Dashboard() {
  const [analytics, setAnalytics] = useState<SystemWideAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // WebSocket connection
  const { 
    isConnected, 
    analyticsData, 
    liveMetrics, 
    requestAnalytics 
  } = useWebSocket('http://localhost:3000');

  useEffect(() => {
    fetchAnalytics();
  }, []);

  // Update analytics when WebSocket data changes
  useEffect(() => {
    if (analyticsData) {
      setAnalytics(analyticsData as SystemWideAnalytics);
      setLoading(false);
    }
  }, [analyticsData]);

  // Update analytics when live metrics change
  useEffect(() => {
    if (liveMetrics) {
      const metrics = liveMetrics as { totalOrders: number; totalRevenue: number; averageOrderValue: number };
      setAnalytics(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          totalOrders: metrics.totalOrders,
          totalRevenue: metrics.totalRevenue,
          averageOrderValue: metrics.averageOrderValue,
        };
      });
    }
  }, [liveMetrics]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await analyticsApi.getSystemWideAnalytics();
      setAnalytics(response.data);
    } catch (err) {
      setError('Failed to fetch analytics data');
      console.error('Error fetching analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-md p-4">
        <p className="text-red-800">{error}</p>
        <button 
          onClick={fetchAnalytics}
          className="mt-2 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
        >
          Retry
        </button>
      </div>
    );
  }

  const stats = [
    {
      name: 'Total Orders',
      value: analytics?.totalOrders || 0,
      icon: ShoppingBagIcon,
      color: 'bg-blue-500',
    },
    {
      name: 'Total Deliveries',
      value: analytics?.totalDeliveries || 0,
      icon: TruckIcon,
      color: 'bg-green-500',
    },
    {
      name: 'Avg Delivery Time',
      value: `${Math.round(analytics?.averageDeliveryTime || 0)} min`,
      icon: ClockIcon,
      color: 'bg-yellow-500',
    },
    {
      name: 'Peak Hours',
      value: analytics?.peakHours?.length || 0,
      icon: ChartBarIcon,
      color: 'bg-purple-500',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Food Delivery Analytics</h1>
          <p className="mt-2 text-gray-600">Real-time insights into your delivery operations</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className={`flex items-center space-x-2 ${isConnected ? 'text-green-600' : 'text-red-600'}`}>
            <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
            <span className="text-sm font-medium">
              {isConnected ? 'Live Connected' : 'Disconnected'}
            </span>
          </div>
          <button
            onClick={requestAnalytics}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm"
          >
            Refresh Data
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div key={stat.name} className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className={`p-3 rounded-md ${stat.color}`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">{stat.name}</p>
                <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts and Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Peak Ordering Times</h3>
          <AnalyticsChart 
            data={analytics?.peakHours || []} 
            type="bar"
            xKey="hour"
            yKey="orderCount"
            xLabel="Hour"
            yLabel="Orders"
          />
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Top Restaurants</h3>
          <div className="space-y-3">
            {analytics?.topRestaurants?.slice(0, 5).map((restaurant: unknown, index: number) => {
              const restaurantData = restaurant as Record<string, unknown>;
              return (
                <div key={restaurantData.restaurant_id ? String(restaurantData.restaurant_id) : `restaurant-${index}`} className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                  <div className="flex items-center">
                    <span className="text-sm font-medium text-gray-500">#{index + 1}</span>
                    <span className="ml-2 text-sm font-medium text-gray-900">{String(restaurantData.restaurant_name || restaurantData.name || 'Unknown Restaurant')}</span>
                  </div>
                  <span className="text-sm text-gray-500">{String(restaurantData.orderCount)} orders</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Recent Orders</h3>
        </div>
        <OrdersTable />
      </div>
    </div>
  );
}
