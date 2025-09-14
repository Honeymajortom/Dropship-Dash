// API service layer for textile backend integration
import { config } from '@/config/config';

const API_BASE_URL = config.api.baseUrl;

// Types for API responses
export interface Product {
  id: number;
  title: string;
  slug: string;
  descriptionHtml?: string;
  storyHtml?: string;
  careInstructions?: string;
  fabricType?: string;
  weave?: string;
  motif?: string;
  craftRegion?: string;
  hsnCode?: string;
  gstRate?: number;
  brand?: string;
  status: 'DRAFT' | 'PUBLISHED';
  createdAt: string;
  updatedAt: string;
}

export interface Order {
  id: number;
  userId?: number;
  email: string;
  status: 'PENDING' | 'PAID' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED' | 'REFUNDED';
  total: number;
  subtotal: number;
  tax: number;
  shipping: number;
  currency: string;
  paymentProvider?: string;
  paymentRef?: string;
  razorpayOrderId?: string;
  razorpaySig?: string;
  supplierStatus?: string;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: number;
  email: string;
  name: string;
  role: 'ADMIN' | 'MANAGER' | 'SUPPORT' | 'CUSTOMER';
  createdAt: string;
}

export interface Category {
  id: number;
  name: string;
  description?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
  message: string;
}

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

// Generic API request function
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  try {
    const token = localStorage.getItem('authToken');
    const fullUrl = `${API_BASE_URL}${endpoint}`;
    
    console.log(`🌐 API Request: ${options.method || 'GET'} ${fullUrl}`);
    console.log('🔑 Token:', token ? 'Present' : 'Missing');
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
      ...options,
    };

    console.log('📤 Request config:', config);
    
    const response = await fetch(fullUrl, config);
    console.log(`📥 Response status: ${response.status} ${response.statusText}`);
    
    const data = await response.json();
    console.log('📦 Response data:', data);

    if (!response.ok) {
      console.error(`❌ HTTP Error: ${response.status} - ${data.error || 'Unknown error'}`);
      throw new Error(data.error || `HTTP error! status: ${response.status}`);
    }

    // Handle different response formats from backend
    if (data.user && data.token) {
      return { data };
    } else if (data.error) {
      return { error: data.error };
    } else {
      return { data };
    }
  } catch (error) {
    console.error('💥 API Request failed:', error);
    return { 
      error: error instanceof Error ? error.message : 'An unknown error occurred' 
    };
  }
}

// Auth API
export const authAPI = {
  login: async (email: string, password: string): Promise<ApiResponse<AuthResponse>> => {
    return apiRequest<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  register: async (userData: { email: string; password: string; name: string }): Promise<ApiResponse<AuthResponse>> => {
    return apiRequest<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },

  logout: () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
  },

  getCurrentUser: (): User | null => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  isAuthenticated: (): boolean => {
    return !!localStorage.getItem('authToken');
  },
};

// Products API
export const productsAPI = {
  getAll: async (): Promise<ApiResponse<Product[]>> => {
    return apiRequest<Product[]>('/products');
  },

  getBySlug: async (slug: string): Promise<ApiResponse<Product>> => {
    return apiRequest<Product>(`/products/${slug}`);
  },

  getCategories: async (): Promise<ApiResponse<Category[]>> => {
    return apiRequest<Category[]>('/products/categories');
  },

  create: async (productData: Partial<Product>): Promise<ApiResponse<Product>> => {
    return apiRequest<Product>('/products', {
      method: 'POST',
      body: JSON.stringify(productData),
    });
  },
};

// Orders API
export const ordersAPI = {
  getAll: async (): Promise<ApiResponse<Order[]>> => {
    return apiRequest<Order[]>('/orders/all');
  },

  create: async (orderData: Partial<Order>): Promise<ApiResponse<Order>> => {
    return apiRequest<Order>('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
  },

  updateStatus: async (orderId: number, status: Order['status']): Promise<ApiResponse<Order>> => {
    return apiRequest<Order>(`/orders/${orderId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },
};

// Users API
export const usersAPI = {
  getAll: async (): Promise<ApiResponse<User[]>> => {
    return apiRequest<User[]>('/users');
  },
  
  getCount: async (): Promise<ApiResponse<{ count: number }>> => {
    return apiRequest<{ count: number }>('/users/count');
  },

  getById: async (id: number): Promise<ApiResponse<User>> => {
    return apiRequest<User>(`/users/${id}`);
  },

  update: async (id: number, userData: Partial<User>): Promise<ApiResponse<User>> => {
    return apiRequest<User>(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  },

  updateRole: async (id: number, role: User['role']): Promise<ApiResponse<User>> => {
    return apiRequest<User>(`/users/${id}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    });
  },

  delete: async (id: number): Promise<ApiResponse<void>> => {
    return apiRequest<void>(`/users/${id}`, {
      method: 'DELETE',
    });
  },
};

// Dashboard Analytics API
export const dashboardAPI = {
  getMetrics: async (): Promise<ApiResponse<{
    totalOrders: number;
    pendingOrders: number;
    totalRevenue: number;
    activeUsers: number;
    lowStockProducts: number;
  }>> => {
    try {
      console.log('📊 Calculating dashboard metrics...');
      
      // Fetch data in parallel
      const [ordersResponse, productsResponse] = await Promise.all([
        ordersAPI.getAll(),
        productsAPI.getAll(),
      ]);

      if (ordersResponse.error) {
        console.warn('❌ Orders error in metrics:', ordersResponse.error);
      }
      if (productsResponse.error) {
        console.warn('❌ Products error in metrics:', productsResponse.error);
      }

      const orders = ordersResponse.data || [];
      const products = productsResponse.data || [];

      const totalOrders = orders.length;
      const pendingOrders = orders.filter(order => order.status === 'PENDING').length;
      const totalRevenue = orders
        .filter(order => order.status === 'PAID' || order.status === 'SHIPPED' || order.status === 'DELIVERED')
        .reduce((sum, order) => sum + Number(order.total || 0), 0);
      const lowStockProducts = products.length;

      console.log('✅ Metrics calculated:', { totalOrders, pendingOrders, totalRevenue, lowStockProducts });

      return {
        data: {
          totalOrders,
          pendingOrders,
          totalRevenue,
          activeUsers: 0, // Will be set separately by useDashboard hook
          lowStockProducts,
        },
      };
    } catch (error) {
      console.error('💥 Error calculating metrics:', error);
      return { error: 'Failed to calculate dashboard metrics' };
    }
  },
};

// Supplier API
export const suppliersAPI = {
  getAll: async (): Promise<ApiResponse<any[]>> => {
    return apiRequest<any[]>('/suppliers');
  },
  
  getById: async (id: number): Promise<ApiResponse<any>> => {
    return apiRequest<any>(`/suppliers/${id}`);
  },
  
  create: async (data: any): Promise<ApiResponse<any>> => {
    return apiRequest<any>('/suppliers', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  
  update: async (id: number, data: any): Promise<ApiResponse<any>> => {
    return apiRequest<any>(`/suppliers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },
  
  delete: async (id: number): Promise<ApiResponse<void>> => {
    return apiRequest<void>(`/suppliers/${id}`, {
      method: 'DELETE',
    });
  },
  
  toggleStatus: async (id: number): Promise<ApiResponse<any>> => {
    return apiRequest<any>(`/suppliers/${id}/toggle`, {
      method: 'PATCH',
    });
  },
};

export default {
  auth: authAPI,
  products: productsAPI,
  orders: ordersAPI,
  users: usersAPI,
  dashboard: dashboardAPI,
  suppliers: suppliersAPI,
};
