import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  RefreshCw,
  Filter,
  Download,
  Eye
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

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
  errorMessage?: string;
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

interface SyncLogsProps {
  syncLogs: SyncLog[];
  isLoading: boolean;
  onRefresh: () => void;
}

export function SyncLogs({ syncLogs, isLoading, onRefresh }: SyncLogsProps) {
  const [filters, setFilters] = useState({
    status: '',
    type: '',
    search: ''
  });
  const [selectedLog, setSelectedLog] = useState<SyncLog | null>(null);

  const filteredLogs = syncLogs.filter(log => {
    if (filters.status && log.status !== filters.status) return false;
    if (filters.type && log.syncType !== filters.type) return false;
    if (filters.search && !log.variant?.product?.title?.toLowerCase().includes(filters.search.toLowerCase())) return false;
    return true;
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'SUCCESS': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'FAILED': return <XCircle className="h-4 w-4 text-red-500" />;
      case 'CONFLICT': return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'IN_PROGRESS': return <Clock className="h-4 w-4 text-blue-500" />;
      case 'PENDING': return <Clock className="h-4 w-4 text-gray-500" />;
      default: return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'SUCCESS': return 'default';
      case 'FAILED': return 'destructive';
      case 'CONFLICT': return 'secondary';
      case 'IN_PROGRESS': return 'outline';
      case 'PENDING': return 'outline';
      default: return 'outline';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'FULL_SYNC': return 'default';
      case 'STOCK': return 'secondary';
      case 'PRICE': return 'outline';
      case 'PRODUCT_INFO': return 'outline';
      default: return 'outline';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const exportLogs = () => {
    const csvContent = [
      ['ID', 'Product', 'SKU', 'Type', 'Status', 'Previous Stock', 'New Stock', 'Previous Price', 'New Price', 'Created At', 'Synced At'].join(','),
      ...filteredLogs.map(log => [
        log.id,
        log.variant?.product?.title || '',
        log.variant?.sku || '',
        log.syncType,
        log.status,
        log.previousStock || '',
        log.newStock || '',
        log.previousPrice || '',
        log.newPrice || '',
        formatDate(log.createdAt),
        log.syncedAt ? formatDate(log.syncedAt) : ''
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sync-logs-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-64" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filters and Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Sync Logs
          </CardTitle>
          <CardDescription>
            Track all inventory synchronization activities
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4 mb-4">
            <Input
              placeholder="Search products..."
              value={filters.search}
              onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
              className="w-64"
            />
            
            <Select value={filters.status} onValueChange={(value) => setFilters(prev => ({ ...prev, status: value }))}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Status</SelectItem>
                <SelectItem value="SUCCESS">Success</SelectItem>
                <SelectItem value="FAILED">Failed</SelectItem>
                <SelectItem value="CONFLICT">Conflict</SelectItem>
                <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                <SelectItem value="PENDING">Pending</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filters.type} onValueChange={(value) => setFilters(prev => ({ ...prev, type: value }))}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Types</SelectItem>
                <SelectItem value="FULL_SYNC">Full Sync</SelectItem>
                <SelectItem value="STOCK">Stock</SelectItem>
                <SelectItem value="PRICE">Price</SelectItem>
                <SelectItem value="PRODUCT_INFO">Product Info</SelectItem>
              </SelectContent>
            </Select>

            <Button onClick={onRefresh} variant="outline" size="sm">
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>

            <Button onClick={exportLogs} variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Sync Logs List */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b">
                <tr>
                  <th className="text-left p-4">Product</th>
                  <th className="text-left p-4">Type</th>
                  <th className="text-left p-4">Status</th>
                  <th className="text-left p-4">Changes</th>
                  <th className="text-left p-4">Created</th>
                  <th className="text-left p-4">Synced</th>
                  <th className="text-left p-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="border-b hover:bg-muted/50">
                    <td className="p-4">
                      <div>
                        <div className="font-medium">
                          {log.variant?.product?.title || 'Unknown Product'}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          SKU: {log.variant?.sku}
                        </div>
                        {log.supplier && (
                          <div className="text-sm text-muted-foreground">
                            Supplier: {log.supplier.name}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="p-4">
                      <Badge variant={getTypeColor(log.syncType)}>
                        {log.syncType.replace('_', ' ')}
                      </Badge>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(log.status)}
                        <Badge variant={getStatusColor(log.status)}>
                          {log.status.replace('_', ' ')}
                        </Badge>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="text-sm space-y-1">
                        {log.previousStock !== undefined && log.newStock !== undefined && (
                          <div>
                            Stock: {log.previousStock} → {log.newStock}
                          </div>
                        )}
                        {log.previousPrice !== undefined && log.newPrice !== undefined && (
                          <div>
                            Price: ₹{log.previousPrice} → ₹{log.newPrice}
                          </div>
                        )}
                        {log.conflictReason && (
                          <div className="text-yellow-600">
                            {log.conflictReason}
                          </div>
                        )}
                        {log.errorMessage && (
                          <div className="text-red-600">
                            {log.errorMessage}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="text-sm">
                        {formatDate(log.createdAt)}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="text-sm">
                        {log.syncedAt ? formatDate(log.syncedAt) : '-'}
                      </div>
                    </td>
                    <td className="p-4">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setSelectedLog(log)}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            View
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                          <DialogHeader>
                            <DialogTitle>Sync Log Details</DialogTitle>
                            <DialogDescription>
                              Detailed information about this synchronization attempt
                            </DialogDescription>
                          </DialogHeader>
                          
                          {selectedLog && (
                            <div className="space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <h4 className="font-medium mb-2">Product Information</h4>
                                  <div className="text-sm space-y-1">
                                    <div>Product: {selectedLog.variant?.product?.title || 'Unknown'}</div>
                                    <div>SKU: {selectedLog.variant?.sku || 'Unknown'}</div>
                                    <div>Supplier: {selectedLog.supplier?.name || 'Unknown'}</div>
                                  </div>
                                </div>
                                
                                <div>
                                  <h4 className="font-medium mb-2">Sync Information</h4>
                                  <div className="text-sm space-y-1">
                                    <div>Type: {selectedLog.syncType}</div>
                                    <div>Status: {selectedLog.status}</div>
                                    <div>Created: {formatDate(selectedLog.createdAt)}</div>
                                    <div>Synced: {selectedLog.syncedAt ? formatDate(selectedLog.syncedAt) : 'Not synced'}</div>
                                  </div>
                                </div>
                              </div>

                              {(selectedLog.previousStock !== undefined || selectedLog.previousPrice !== undefined) && (
                                <div>
                                  <h4 className="font-medium mb-2">Changes</h4>
                                  <div className="space-y-2">
                                    {selectedLog.previousStock !== undefined && selectedLog.newStock !== undefined && (
                                      <div className="p-3 border rounded-lg">
                                        <div className="font-medium">Stock Changes</div>
                                        <div className="text-sm text-muted-foreground">
                                          {selectedLog.previousStock} → {selectedLog.newStock}
                                          {selectedLog.newStock > selectedLog.previousStock && (
                                            <span className="text-green-600 ml-2">(+{selectedLog.newStock - selectedLog.previousStock})</span>
                                          )}
                                          {selectedLog.newStock < selectedLog.previousStock && (
                                            <span className="text-red-600 ml-2">({selectedLog.newStock - selectedLog.previousStock})</span>
                                          )}
                                        </div>
                                      </div>
                                    )}
                                    
                                    {selectedLog.previousPrice !== undefined && selectedLog.newPrice !== undefined && (
                                      <div className="p-3 border rounded-lg">
                                        <div className="font-medium">Price Changes</div>
                                        <div className="text-sm text-muted-foreground">
                                          ₹{selectedLog.previousPrice} → ₹{selectedLog.newPrice}
                                          {selectedLog.newPrice > selectedLog.previousPrice && (
                                            <span className="text-green-600 ml-2">(+₹{selectedLog.newPrice - selectedLog.previousPrice})</span>
                                          )}
                                          {selectedLog.newPrice < selectedLog.previousPrice && (
                                            <span className="text-red-600 ml-2">(-₹{selectedLog.previousPrice - selectedLog.newPrice})</span>
                                          )}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              )}

                              {selectedLog.conflictReason && (
                                <div className="p-3 border border-yellow-200 bg-yellow-50 rounded-lg">
                                  <h4 className="font-medium text-yellow-800 mb-1">Conflict Reason</h4>
                                  <div className="text-sm text-yellow-700">
                                    {selectedLog.conflictReason}
                                  </div>
                                </div>
                              )}

                              {selectedLog.errorMessage && (
                                <div className="p-3 border border-red-200 bg-red-50 rounded-lg">
                                  <h4 className="font-medium text-red-800 mb-1">Error Message</h4>
                                  <div className="text-sm text-red-700">
                                    {selectedLog.errorMessage}
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </DialogContent>
                      </Dialog>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredLogs.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No sync logs found
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
