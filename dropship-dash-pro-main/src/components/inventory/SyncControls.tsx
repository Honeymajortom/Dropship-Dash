import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  RefreshCw, 
  Settings, 
  Play, 
  Pause, 
  Clock,
  CheckCircle,
  AlertTriangle,
  Info
} from "lucide-react";
import { toast } from "sonner";

interface SyncControlsProps {
  onSyncInventory: (data: any) => Promise<void>;
  isLoading: boolean;
}

export function SyncControls({ onSyncInventory, isLoading }: SyncControlsProps) {
  const [syncConfig, setSyncConfig] = useState({
    syncType: 'FULL_SYNC',
    selectedSuppliers: [] as number[],
    selectedVariants: [] as number[],
    autoResolve: false,
    conflictResolution: 'MANUAL_REVIEW',
    scheduleEnabled: false,
    scheduleInterval: '1',
    notes: ''
  });

  const [isRunning, setIsRunning] = useState(false);
  const [lastSync, setLastSync] = useState<Date | null>(null);

  const handleSyncNow = async () => {
    try {
      setIsRunning(true);
      await onSyncInventory({
        variantIds: syncConfig.selectedVariants.length > 0 ? syncConfig.selectedVariants : undefined,
        supplierIds: syncConfig.selectedSuppliers.length > 0 ? syncConfig.selectedSuppliers : undefined,
        syncType: syncConfig.syncType
      });
      
      setLastSync(new Date());
      toast.success('Inventory sync completed successfully');
    } catch (error) {
      toast.error('Inventory sync failed');
    } finally {
      setIsRunning(false);
    }
  };

  const handleScheduleToggle = () => {
    setSyncConfig(prev => ({
      ...prev,
      scheduleEnabled: !prev.scheduleEnabled
    }));
  };

  const handleSupplierToggle = (supplierId: number) => {
    setSyncConfig(prev => ({
      ...prev,
      selectedSuppliers: prev.selectedSuppliers.includes(supplierId)
        ? prev.selectedSuppliers.filter(id => id !== supplierId)
        : [...prev.selectedSuppliers, supplierId]
    }));
  };

  const handleVariantToggle = (variantId: number) => {
    setSyncConfig(prev => ({
      ...prev,
      selectedVariants: prev.selectedVariants.includes(variantId)
        ? prev.selectedVariants.filter(id => id !== variantId)
        : [...prev.selectedVariants, variantId]
    }));
  };

  // Mock data - replace with actual data from API
  const suppliers = [
    { id: 1, name: 'Textile Supplier A', enabled: true },
    { id: 2, name: 'Fabric Wholesale B', enabled: true },
    { id: 3, name: 'Handloom Direct C', enabled: false },
  ];

  const variants = [
    { id: 1, sku: 'SKU001', name: 'Banarasi Silk Saree' },
    { id: 2, sku: 'SKU002', name: 'Kanjeevaram Saree' },
    { id: 3, sku: 'SKU003', name: 'Chanderi Cotton Saree' },
  ];

  return (
    <div className="space-y-6">
      {/* Sync Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Sync Configuration
          </CardTitle>
          <CardDescription>
            Configure inventory synchronization settings and preferences
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Sync Type */}
          <div className="space-y-2">
            <Label>Sync Type</Label>
            <Select value={syncConfig.syncType} onValueChange={(value) => setSyncConfig(prev => ({ ...prev, syncType: value }))}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="FULL_SYNC">Full Sync (Stock + Price + Product Info)</SelectItem>
                <SelectItem value="STOCK">Stock Only</SelectItem>
                <SelectItem value="PRICE">Price Only</SelectItem>
                <SelectItem value="PRODUCT_INFO">Product Info Only</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Suppliers Selection */}
          <div className="space-y-2">
            <Label>Select Suppliers</Label>
            <div className="space-y-2">
              {suppliers.map((supplier) => (
                <div key={supplier.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={`supplier-${supplier.id}`}
                    checked={syncConfig.selectedSuppliers.includes(supplier.id)}
                    onCheckedChange={() => handleSupplierToggle(supplier.id)}
                    disabled={!supplier.enabled}
                  />
                  <Label 
                    htmlFor={`supplier-${supplier.id}`}
                    className={`text-sm ${!supplier.enabled ? 'text-muted-foreground' : ''}`}
                  >
                    {supplier.name}
                    {!supplier.enabled && <span className="ml-2 text-xs">(Disabled)</span>}
                  </Label>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              Leave empty to sync with all enabled suppliers
            </p>
          </div>

          {/* Variants Selection */}
          <div className="space-y-2">
            <Label>Select Specific Variants (Optional)</Label>
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {variants.map((variant) => (
                <div key={variant.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={`variant-${variant.id}`}
                    checked={syncConfig.selectedVariants.includes(variant.id)}
                    onCheckedChange={() => handleVariantToggle(variant.id)}
                  />
                  <Label htmlFor={`variant-${variant.id}`} className="text-sm">
                    {variant.name} ({variant.sku})
                  </Label>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              Leave empty to sync all variants
            </p>
          </div>

          {/* Auto Resolution */}
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="auto-resolve"
                checked={syncConfig.autoResolve}
                onCheckedChange={(checked) => setSyncConfig(prev => ({ ...prev, autoResolve: checked as boolean }))}
              />
              <Label htmlFor="auto-resolve">Enable Auto-Resolution</Label>
            </div>
            <p className="text-xs text-muted-foreground">
              Automatically resolve conflicts based on predefined rules
            </p>
          </div>

          {syncConfig.autoResolve && (
            <div className="space-y-2">
              <Label>Conflict Resolution Strategy</Label>
              <Select value={syncConfig.conflictResolution} onValueChange={(value) => setSyncConfig(prev => ({ ...prev, conflictResolution: value }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACCEPT_SUPPLIER">Accept Supplier Values</SelectItem>
                  <SelectItem value="KEEP_LOCAL">Keep Local Values</SelectItem>
                  <SelectItem value="MANUAL_REVIEW">Mark for Manual Review</SelectItem>
                  <SelectItem value="AUTO_RESOLVE">Smart Auto-Resolution</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Notes */}
          <div className="space-y-2">
            <Label>Notes (Optional)</Label>
            <Textarea
              value={syncConfig.notes}
              onChange={(e) => setSyncConfig(prev => ({ ...prev, notes: e.target.value }))}
              placeholder="Add notes about this sync operation..."
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      {/* Scheduled Sync */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Scheduled Sync
          </CardTitle>
          <CardDescription>
            Set up automatic synchronization at regular intervals
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="schedule-enabled"
              checked={syncConfig.scheduleEnabled}
              onCheckedChange={handleScheduleToggle}
            />
            <Label htmlFor="schedule-enabled">Enable Scheduled Sync</Label>
          </div>

          {syncConfig.scheduleEnabled && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Sync Interval</Label>
                <Select value={syncConfig.scheduleInterval} onValueChange={(value) => setSyncConfig(prev => ({ ...prev, scheduleInterval: value }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0.5">Every 30 minutes</SelectItem>
                    <SelectItem value="1">Every hour</SelectItem>
                    <SelectItem value="6">Every 6 hours</SelectItem>
                    <SelectItem value="12">Every 12 hours</SelectItem>
                    <SelectItem value="24">Daily</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  Scheduled sync will run automatically using the current configuration.
                  You can modify the settings above and they will apply to future scheduled runs.
                </AlertDescription>
              </Alert>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Manual Sync Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Play className="h-5 w-5" />
            Manual Sync Controls
          </CardTitle>
          <CardDescription>
            Execute synchronization manually with current settings
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <Button 
              onClick={handleSyncNow}
              disabled={isLoading || isRunning}
              className="flex items-center gap-2"
            >
              {isRunning ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <Play className="h-4 w-4" />
              )}
              {isRunning ? 'Syncing...' : 'Sync Now'}
            </Button>

            {lastSync && (
              <div className="text-sm text-muted-foreground">
                Last sync: {lastSync.toLocaleString()}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 border rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span className="text-sm font-medium">Success Rate</span>
              </div>
              <div className="text-2xl font-bold">85%</div>
              <div className="text-xs text-muted-foreground">Last 30 days</div>
            </div>

            <div className="p-4 border rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="h-4 w-4 text-yellow-500" />
                <span className="text-sm font-medium">Conflicts</span>
              </div>
              <div className="text-2xl font-bold">12</div>
              <div className="text-xs text-muted-foreground">Requiring review</div>
            </div>

            <div className="p-4 border rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="h-4 w-4 text-blue-500" />
                <span className="text-sm font-medium">Avg. Duration</span>
              </div>
              <div className="text-2xl font-bold">2.3m</div>
              <div className="text-xs text-muted-foreground">Per sync operation</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Sync Status */}
      {isRunning && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <RefreshCw className="h-5 w-5 animate-spin text-blue-500" />
              <div>
                <div className="font-medium">Synchronization in Progress</div>
                <div className="text-sm text-muted-foreground">
                  Syncing inventory with suppliers... This may take a few minutes.
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
