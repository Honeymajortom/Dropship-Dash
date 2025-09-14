import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  CheckCircle, 
  Clock,
  Package,
  DollarSign,
  RefreshCw
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface InventorySyncDashboardProps {
  data: any;
  isLoading: boolean;
  onSyncInventory: (data: any) => Promise<void>;
}

export function InventorySyncDashboard({ data, isLoading, onSyncInventory }: InventorySyncDashboardProps) {
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-4 w-48" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-32 w-full" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-4 w-48" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-32 w-full" />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const handleQuickSync = async () => {
    try {
      await onSyncInventory({ syncType: 'FULL_SYNC' });
    } catch (error) {
      console.error('Quick sync failed:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Sync Status Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Sync Status Overview
            </CardTitle>
            <CardDescription>
              Current synchronization status across all suppliers
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Success Rate</span>
                <span>85%</span>
              </div>
              <Progress value={85} className="h-2" />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {data?.syncStats?.find((s: any) => s.status === 'SUCCESS')?.count || 0}
                </div>
                <div className="text-xs text-muted-foreground">Successful</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">
                  {data?.syncStats?.find((s: any) => s.status === 'FAILED')?.count || 0}
                </div>
                <div className="text-xs text-muted-foreground">Failed</div>
              </div>
            </div>
            
            <Button onClick={handleQuickSync} className="w-full" size="sm">
              <RefreshCw className="h-4 w-4 mr-2" />
              Quick Sync All
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Critical Issues
            </CardTitle>
            <CardDescription>
              Issues requiring immediate attention
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge variant="destructive">Critical</Badge>
                  <span className="text-sm">Stock Discrepancies</span>
                </div>
                <span className="text-sm font-medium">
                  {data?.criticalDiscrepancies || 0}
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">High</Badge>
                  <span className="text-sm">Price Conflicts</span>
                </div>
                <span className="text-sm font-medium">
                  {data?.priceConflicts?.filter((p: any) => p.severity === 'HIGH').length || 0}
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge variant="outline">Low Stock</Badge>
                  <span className="text-sm">Items Below 10</span>
                </div>
                <span className="text-sm font-medium">
                  {data?.lowStockItems?.length || 0}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Recent Sync Activity
            </CardTitle>
            <CardDescription>
              Latest synchronization attempts
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data?.recentSyncLogs?.slice(0, 5).map((log: any) => (
                <div key={log.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${
                      log.status === 'SUCCESS' ? 'bg-green-500' :
                      log.status === 'FAILED' ? 'bg-red-500' :
                      log.status === 'CONFLICT' ? 'bg-yellow-500' :
                      'bg-gray-500'
                    }`} />
                    <div>
                      <div className="text-sm font-medium">
                        {log.variant?.product?.title || 'Unknown Product'}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {log.syncType} • {new Date(log.createdAt).toLocaleString()}
                      </div>
                    </div>
                  </div>
                  <Badge variant={
                    log.status === 'SUCCESS' ? 'default' :
                    log.status === 'FAILED' ? 'destructive' :
                    log.status === 'CONFLICT' ? 'secondary' :
                    'outline'
                  }>
                    {log.status}
                  </Badge>
                </div>
              )) || (
                <div className="text-center py-4 text-muted-foreground">
                  No recent sync activity
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Low Stock Alert
            </CardTitle>
            <CardDescription>
              Products running low on inventory
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data?.lowStockItems?.slice(0, 5).map((item: any) => (
                <div key={item.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <div className="text-sm font-medium">
                      {item.product?.title || 'Unknown Product'}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      SKU: {item.sku}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-red-600">
                      {item.stockQty} units
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {item.stockQty < 5 ? 'Critical' : 'Low'}
                    </div>
                  </div>
                </div>
              )) || (
                <div className="text-center py-4 text-muted-foreground">
                  No low stock items
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Price Conflicts */}
      {data?.priceConflicts && data.priceConflicts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Price Conflicts
            </CardTitle>
            <CardDescription>
              Products with pricing discrepancies
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data.priceConflicts.slice(0, 5).map((conflict: any) => (
                <div key={conflict.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <div className="text-sm font-medium">
                      {conflict.variant?.product?.title || 'Unknown Product'}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {conflict.supplier?.name || 'Unknown Supplier'}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium">
                      ₹{conflict.localValue} → ₹{conflict.supplierValue}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {conflict.percentageDifference?.toFixed(1)}% difference
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
