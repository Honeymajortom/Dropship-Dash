import { useState, useEffect } from 'react';
import { dashboardAPI, ordersAPI, productsAPI, usersAPI } from '@/services/api';

interface DashboardMetrics {
  totalOrders: number;
  pendingOrders: number;
  totalRevenue: number;
  activeUsers: number;
  lowStockProducts: number;
}

interface DashboardData {
  metrics: DashboardMetrics;
  recentOrders: any[];
  recentProducts: any[];
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

export const useDashboard = (): DashboardData => {
  const [metrics, setMetrics] = useState<DashboardMetrics>({
    totalOrders: 0,
    pendingOrders: 0,
    totalRevenue: 0,
    activeUsers: 0,
    lowStockProducts: 0,
  });
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [recentProducts, setRecentProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      console.log('🚀 Starting dashboard data fetch...');

      // Fetch metrics
      console.log('📊 Fetching metrics...');
      const metricsResponse = await dashboardAPI.getMetrics();
      console.log('📊 Metrics response:', metricsResponse);
      
      if (metricsResponse.error) {
        console.warn('❌ Metrics error:', metricsResponse.error);
        // Don't return here, continue with other data
      } else if (metricsResponse.data) {
        console.log('✅ Metrics data received:', metricsResponse.data);
        setMetrics(metricsResponse.data);
      }

      // Fetch recent orders
      console.log('📦 Fetching orders...');
      const ordersResponse = await ordersAPI.getAll();
      console.log('📦 Orders response:', ordersResponse);
      
      if (ordersResponse.error) {
        console.warn('❌ Orders error:', ordersResponse.error);
      } else if (ordersResponse.data) {
        console.log('✅ Orders data received:', ordersResponse.data);
        console.log('📦 Number of orders:', ordersResponse.data.length);
        const sortedOrders = ordersResponse.data
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          .slice(0, 5);
        console.log('📦 Recent orders:', sortedOrders);
        setRecentOrders(sortedOrders);
      }

      // Fetch recent products
      console.log('🏷️ Fetching products...');
      const productsResponse = await productsAPI.getAll();
      console.log('🏷️ Products response:', productsResponse);
      
      if (productsResponse.error) {
        console.warn('❌ Products error:', productsResponse.error);
      } else if (productsResponse.data) {
        console.log('✅ Products data received:', productsResponse.data);
        console.log('🏷️ Number of products:', productsResponse.data.length);
        const sortedProducts = productsResponse.data
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          .slice(0, 5);
        console.log('🏷️ Recent products:', sortedProducts);
        setRecentProducts(sortedProducts);
      }

      // Fetch user count
      console.log('👥 Fetching user count...');
      const userCountResponse = await usersAPI.getCount();
      console.log('👥 User count response:', userCountResponse);
      
      if (userCountResponse.error) {
        console.warn('❌ User count error:', userCountResponse.error);
      } else if (userCountResponse.data) {
        console.log('✅ User count received:', userCountResponse.data);
        setMetrics(prev => ({ ...prev, activeUsers: userCountResponse.data.count }));
      }

      // If all requests failed, show a generic error
      if (metricsResponse.error && ordersResponse.error && productsResponse.error) {
        console.error('💥 All API requests failed!');
        setError('Failed to fetch dashboard data. Please check if the backend is running.');
      } else {
        console.log('🎉 Dashboard data fetch completed successfully!');
        console.log('📊 Final metrics:', {
          totalOrders: metrics.totalOrders,
          pendingOrders: metrics.pendingOrders,
          totalRevenue: metrics.totalRevenue,
          activeUsers: metrics.activeUsers,
          lowStockProducts: metrics.lowStockProducts
        });
      }

    } catch (err) {
      console.error('💥 Dashboard fetch error:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const refetch = () => {
    fetchDashboardData();
  };

  return {
    metrics,
    recentOrders,
    recentProducts,
    isLoading,
    error,
    refetch,
  };
};
