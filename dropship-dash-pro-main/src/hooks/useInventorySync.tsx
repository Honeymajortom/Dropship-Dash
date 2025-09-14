import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

const API_BASE_URL = 'http://localhost:5000/api';

interface InventorySyncDashboardData {
  totalVariants: number;
  totalDiscrepancies: number;
  criticalDiscrepancies: number;
  recentSyncLogs: any[];
  syncStats: any[];
  lowStockItems: any[];
  priceConflicts: any[];
}

interface Discrepancy {
  id: number;
  variantId: number;
  supplierId?: number;
  discrepancyType: 'STOCK_MISMATCH' | 'PRICE_MISMATCH' | 'PRODUCT_UNAVAILABLE' | 'SUPPLIER_OUT_OF_STOCK';
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  localValue: number;
  supplierValue: number;
  difference: number;
  percentageDifference: number;
  status: 'DETECTED' | 'IN_REVIEW' | 'RESOLVED' | 'IGNORED';
  resolutionAction?: string;
  notes?: string;
  createdAt: string;
  variant?: {
    id: number;
    sku: string;
    product?: {
      title: string;
    };
  };
  supplier?: {
    id: number;
    name: string;
  };
}

interface SyncLog {
  id: number;
  variantId: number;
  supplierId?: number;
  syncType: 'STOCK' | 'PRICE' | 'PRODUCT_INFO' | 'FULL_SYNC';
  status: 'PENDING' | 'IN_PROGRESS' | 'SUCCESS' | 'FAILED' | 'CONFLICT';
  previousStock?: number;
  newStock?: number;
  previousPrice?: number;
  newPrice?: number;
  conflictReason?: string;
  syncedAt?: string;
  createdAt: string;
  variant?: {
    id: number;
    sku: string;
    product?: {
      title: string;
    };
  };
  supplier?: {
    id: number;
    name: string;
  };
}

// API functions
const inventorySyncAPI = {
  getDashboardData: async (): Promise<InventorySyncDashboardData> => {
    const response = await fetch(`${API_BASE_URL}/inventory-sync/dashboard`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
      },
    });
    if (!response.ok) throw new Error('Failed to fetch dashboard data');
    const result = await response.json();
    return result.data;
  },

  getDiscrepancies: async (params: {
    page?: number;
    limit?: number;
    status?: string;
    severity?: string;
    type?: string;
    supplierId?: number;
  } = {}): Promise<{ discrepancies: Discrepancy[]; pagination: any }> => {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) searchParams.append(key, value.toString());
    });
    
    const response = await fetch(`${API_BASE_URL}/inventory-sync/discrepancies?${searchParams}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
      },
    });
    if (!response.ok) throw new Error('Failed to fetch discrepancies');
    const result = await response.json();
    return result.data;
  },

  getSyncLogs: async (params: {
    page?: number;
    limit?: number;
    status?: string;
    type?: string;
    variantId?: number;
    supplierId?: number;
  } = {}): Promise<{ syncLogs: SyncLog[]; pagination: any }> => {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) searchParams.append(key, value.toString());
    });
    
    const response = await fetch(`${API_BASE_URL}/inventory-sync/sync-logs?${searchParams}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
      },
    });
    if (!response.ok) throw new Error('Failed to fetch sync logs');
    const result = await response.json();
    return result.data;
  },

  syncInventory: async (data: {
    variantIds?: number[];
    supplierIds?: number[];
    syncType?: string;
  }): Promise<any> => {
    const response = await fetch(`${API_BASE_URL}/inventory-sync/sync`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to sync inventory');
    const result = await response.json();
    return result.data;
  },

  resolveDiscrepancy: async (id: number, data: {
    resolutionAction: string;
    notes?: string;
  }): Promise<any> => {
    const response = await fetch(`${API_BASE_URL}/inventory-sync/discrepancies/${id}/resolve`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to resolve discrepancy');
    const result = await response.json();
    return result.data;
  },

  bulkResolveDiscrepancies: async (data: {
    discrepancyIds: number[];
    resolutionAction: string;
    notes?: string;
  }): Promise<any> => {
    const response = await fetch(`${API_BASE_URL}/inventory-sync/discrepancies/bulk-resolve`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to bulk resolve discrepancies');
    const result = await response.json();
    return result.data;
  },
};

export function useInventorySync() {
  const queryClient = useQueryClient();
  const [discrepancyFilters, setDiscrepancyFilters] = useState({});
  const [syncLogFilters, setSyncLogFilters] = useState({});

  // Dashboard data query
  const {
    data: dashboardData,
    isLoading: dashboardLoading,
    error: dashboardError,
    refetch: refetchDashboard
  } = useQuery({
    queryKey: ['inventory-sync-dashboard'],
    queryFn: inventorySyncAPI.getDashboardData,
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  // Discrepancies query
  const {
    data: discrepanciesData,
    isLoading: discrepanciesLoading,
    error: discrepanciesError,
    refetch: refetchDiscrepancies
  } = useQuery({
    queryKey: ['inventory-sync-discrepancies', discrepancyFilters],
    queryFn: () => inventorySyncAPI.getDiscrepancies(discrepancyFilters),
  });

  // Sync logs query
  const {
    data: syncLogsData,
    isLoading: syncLogsLoading,
    error: syncLogsError,
    refetch: refetchSyncLogs
  } = useQuery({
    queryKey: ['inventory-sync-logs', syncLogFilters],
    queryFn: () => inventorySyncAPI.getSyncLogs(syncLogFilters),
  });

  // Sync inventory mutation
  const syncInventoryMutation = useMutation({
    mutationFn: inventorySyncAPI.syncInventory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory-sync-dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['inventory-sync-discrepancies'] });
      queryClient.invalidateQueries({ queryKey: ['inventory-sync-logs'] });
    },
  });

  // Resolve discrepancy mutation
  const resolveDiscrepancyMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => 
      inventorySyncAPI.resolveDiscrepancy(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory-sync-dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['inventory-sync-discrepancies'] });
    },
  });

  // Bulk resolve discrepancies mutation
  const bulkResolveDiscrepanciesMutation = useMutation({
    mutationFn: inventorySyncAPI.bulkResolveDiscrepancies,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory-sync-dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['inventory-sync-discrepancies'] });
    },
  });

  // Combined loading state
  const isLoading = dashboardLoading || discrepanciesLoading || syncLogsLoading;
  
  // Combined error state
  const error = dashboardError || discrepanciesError || syncLogsError;

  // Refetch all data
  const refetch = () => {
    refetchDashboard();
    refetchDiscrepancies();
    refetchSyncLogs();
  };

  // Sync inventory function
  const syncInventory = async (data: {
    variantIds?: number[];
    supplierIds?: number[];
    syncType?: string;
  }) => {
    return syncInventoryMutation.mutateAsync(data);
  };

  // Resolve discrepancy function
  const resolveDiscrepancy = async (id: number, data: {
    resolutionAction: string;
    notes?: string;
  }) => {
    return resolveDiscrepancyMutation.mutateAsync({ id, data });
  };

  // Bulk resolve discrepancies function
  const bulkResolveDiscrepancies = async (data: {
    discrepancyIds: number[];
    resolutionAction: string;
    notes?: string;
  }) => {
    return bulkResolveDiscrepanciesMutation.mutateAsync(data);
  };

  return {
    dashboardData,
    discrepancies: discrepanciesData?.discrepancies || [],
    discrepanciesPagination: discrepanciesData?.pagination,
    syncLogs: syncLogsData?.syncLogs || [],
    syncLogsPagination: syncLogsData?.pagination,
    isLoading,
    error: error?.message,
    refetch,
    syncInventory,
    resolveDiscrepancy,
    bulkResolveDiscrepancies,
    setDiscrepancyFilters,
    setSyncLogFilters,
    isSyncing: syncInventoryMutation.isPending,
    isResolving: resolveDiscrepancyMutation.isPending,
    isBulkResolving: bulkResolveDiscrepanciesMutation.isPending,
  };
}
