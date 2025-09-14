import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Package, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  RefreshCw, 
  TrendingUp,
  TrendingDown,
  DollarSign,
  BarChart3,
  Filter,
  Download,
  Upload
} from "lucide-react";
import { InventorySyncDashboard } from "@/components/inventory/InventorySyncDashboard";
import { DiscrepancyList } from "@/components/inventory/DiscrepancyList";
import { SyncLogs } from "@/components/inventory/SyncLogs";
import { SyncControls } from "@/components/inventory/SyncControls";
import { useInventorySync } from "@/hooks/useInventorySync";

export default function InventorySync() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const { 
    dashboardData, 
    discrepancies, 
    syncLogs, 
    isLoading, 
    error, 
    refetch,
    syncInventory,
    resolveDiscrepancy,
    bulkResolveDiscrepancies
  } = useInventorySync();

  if (error) {
    return (
      <div className="space-y-6">
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            Error loading inventory sync data: {error}
          </AlertDescription>
        </Alert>
        <Button onClick={refetch} variant="outline">
          <RefreshCw className="h-4 w-4 mr-2" />
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Inventory Sync Management</h1>
          <p className="text-muted-foreground mt-1">
            Monitor inventory discrepancies, sync stock levels with suppliers, and resolve pricing conflicts
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button variant="outline" size="sm">
            <Upload className="h-4 w-4 mr-2" />
            Import
          </Button>
          <Button onClick={refetch} size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Variants</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {isLoading ? "..." : dashboardData?.totalVariants || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Products in catalog
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Discrepancies</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {isLoading ? "..." : dashboardData?.totalDiscrepancies || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              {dashboardData?.criticalDiscrepancies || 0} critical
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
            <TrendingDown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {isLoading ? "..." : dashboardData?.lowStockItems?.length || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Below 10 units
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Price Conflicts</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {isLoading ? "..." : dashboardData?.priceConflicts?.length || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Requiring review
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="discrepancies">
            Discrepancies
            {dashboardData?.totalDiscrepancies > 0 && (
              <Badge variant="destructive" className="ml-2">
                {dashboardData.totalDiscrepancies}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="sync-logs">Sync Logs</TabsTrigger>
          <TabsTrigger value="controls">Sync Controls</TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="space-y-4">
          <InventorySyncDashboard 
            data={dashboardData} 
            isLoading={isLoading}
            onSyncInventory={syncInventory}
          />
        </TabsContent>

        <TabsContent value="discrepancies" className="space-y-4">
          <DiscrepancyList 
            discrepancies={discrepancies}
            isLoading={isLoading}
            onResolveDiscrepancy={resolveDiscrepancy}
            onBulkResolve={bulkResolveDiscrepancies}
            onRefresh={refetch}
          />
        </TabsContent>

        <TabsContent value="sync-logs" className="space-y-4">
          <SyncLogs 
            syncLogs={syncLogs}
            isLoading={isLoading}
            onRefresh={refetch}
          />
        </TabsContent>

        <TabsContent value="controls" className="space-y-4">
          <SyncControls 
            onSyncInventory={syncInventory}
            isLoading={isLoading}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
