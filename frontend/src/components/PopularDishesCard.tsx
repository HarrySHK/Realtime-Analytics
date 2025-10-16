'use client';

import { useState, useEffect } from 'react';
import { PopularDish } from '@/types';
import { analyticsApi } from '@/services/api';

interface PopularDishesCardProps {
  restaurantId?: number;
}

export default function PopularDishesCard({ restaurantId }: PopularDishesCardProps) {
  const [dishes, setDishes] = useState<PopularDish[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPopularDishes = async () => {
    try {
      setLoading(true);
      const response = await analyticsApi.getPopularDishes(restaurantId!, 5);
      setDishes(response.data);
    } catch (err) {
      setError('Failed to fetch popular dishes');
      console.error('Error fetching popular dishes:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (restaurantId) {
      fetchPopularDishes();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restaurantId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-32">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 text-center text-red-600">
        {error}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-medium text-gray-900 mb-4">Popular Dishes</h3>
      <div className="space-y-3">
        {dishes.map((dish, index) => (
          <div key={dish.dish_id} className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
            <div className="flex items-center">
              <span className="text-sm font-medium text-gray-500">#{index + 1}</span>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-900">{dish.dish_name}</p>
                <p className="text-xs text-gray-500">{dish.dish_category}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">{dish.totalSold} sold</p>
              <p className="text-xs text-gray-500">${dish.dish_price}</p>
            </div>
          </div>
        ))}
      </div>
      
      {dishes.length === 0 && (
        <div className="text-center py-4 text-gray-500">
          No popular dishes data available
        </div>
      )}
    </div>
  );
}
