import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Filter, 
  RefreshCw,
  CheckSquare,
  Square,
  DollarSign,
  Package,
  TrendingUp,
  TrendingDown
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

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

interface DiscrepancyListProps {
  discrepancies: Discrepancy[];
  isLoading: boolean;
  onResolveDiscrepancy: (id: number, data: any) => Promise<void>;
  onBulkResolve: (data: any) => Promise<void>;
  onRefresh: () => void;
}

export function DiscrepancyList({ 
  discrepancies, 
  isLoading, 
  onResolveDiscrepancy, 
  onBulkResolve, 
  onRefresh 
}: DiscrepancyListProps) {
  const [selectedDiscrepancies, setSelectedDiscrepancies] = useState<number[]>([]);
  const [filters, setFilters] = useState({
    status: '',
    severity: '',
    type: '',
    search: ''
  });
  const [resolveDialogOpen, setResolveDialogOpen] = useState(false);
  const [selectedDiscrepancy, setSelectedDiscrepancy] = useState<Discrepancy | null>(null);
  const [resolutionData, setResolutionData] = useState({
    resolutionAction: '',
    notes: ''
  });

  const filteredDiscrepancies = discrepancies.filter(discrepancy => {
    if (filters.status && discrepancy.status !== filters.status) return false;
    if (filters.severity && discrepancy.severity !== filters.severity) return false;
    if (filters.type && discrepancy.discrepancyType !== filters.type) return false;
    if (filters.search && !discrepancy.variant?.product?.title?.toLowerCase().includes(filters.search.toLowerCase())) return false;
    return true;
  });

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedDiscrepancies(filteredDiscrepancies.map(d => d.id));
    } else {
      setSelectedDiscrepancies([]);
    }
  };

  const handleSelectDiscrepancy = (id: number, checked: boolean) => {
    if (checked) {
      setSelectedDiscrepancies(prev => [...prev, id]);
    } else {
      setSelectedDiscrepancies(prev => prev.filter(d => d !== id));
    }
  };

  const handleResolveDiscrepancy = async () => {
    if (!selectedDiscrepancy || !resolutionData.resolutionAction) return;

    try {
      await onResolveDiscrepancy(selectedDiscrepancy.id, resolutionData);
      toast.success('Discrepancy resolved successfully');
      setResolveDialogOpen(false);
      setSelectedDiscrepancy(null);
      setResolutionData({ resolutionAction: '', notes: '' });
      onRefresh();
    } catch (error) {
      toast.error('Failed to resolve discrepancy');
    }
  };

  const handleBulkResolve = async () => {
    if (selectedDiscrepancies.length === 0) return;

    try {
      await onBulkResolve({
        discrepancyIds: selectedDiscrepancies,
        resolutionAction: 'KEEP_LOCAL',
        notes: 'Bulk resolved'
      });
      toast.success(`${selectedDiscrepancies.length} discrepancies resolved`);
      setSelectedDiscrepancies([]);
      onRefresh();
    } catch (error) {
      toast.error('Failed to bulk resolve discrepancies');
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'CRITICAL': return 'destructive';
      case 'HIGH': return 'destructive';
      case 'MEDIUM': return 'secondary';
      case 'LOW': return 'outline';
      default: return 'outline';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'DETECTED': return 'destructive';
      case 'IN_REVIEW': return 'secondary';
      case 'RESOLVED': return 'default';
      case 'IGNORED': return 'outline';
      default: return 'outline';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'STOCK_MISMATCH': return <Package className="h-4 w-4" />;
      case 'PRICE_MISMATCH': return <DollarSign className="h-4 w-4" />;
      case 'PRODUCT_UNAVAILABLE': return <AlertTriangle className="h-4 w-4" />;
      case 'SUPPLIER_OUT_OF_STOCK': return <TrendingDown className="h-4 w-4" />;
      default: return <AlertTriangle className="h-4 w-4" />;
    }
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
              <Skeleton key={i} className="h-20 w-full" />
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
            <Filter className="h-5 w-5" />
            Discrepancies
          </CardTitle>
          <CardDescription>
            Monitor and resolve inventory discrepancies with suppliers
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
                <SelectItem value="DETECTED">Detected</SelectItem>
                <SelectItem value="IN_REVIEW">In Review</SelectItem>
                <SelectItem value="RESOLVED">Resolved</SelectItem>
                <SelectItem value="IGNORED">Ignored</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filters.severity} onValueChange={(value) => setFilters(prev => ({ ...prev, severity: value }))}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Severity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Severity</SelectItem>
                <SelectItem value="CRITICAL">Critical</SelectItem>
                <SelectItem value="HIGH">High</SelectItem>
                <SelectItem value="MEDIUM">Medium</SelectItem>
                <SelectItem value="LOW">Low</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filters.type} onValueChange={(value) => setFilters(prev => ({ ...prev, type: value }))}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Types</SelectItem>
                <SelectItem value="STOCK_MISMATCH">Stock Mismatch</SelectItem>
                <SelectItem value="PRICE_MISMATCH">Price Mismatch</SelectItem>
                <SelectItem value="PRODUCT_UNAVAILABLE">Product Unavailable</SelectItem>
                <SelectItem value="SUPPLIER_OUT_OF_STOCK">Supplier Out of Stock</SelectItem>
              </SelectContent>
            </Select>

            <Button onClick={onRefresh} variant="outline" size="sm">
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>

          {selectedDiscrepancies.length > 0 && (
            <div className="flex items-center gap-2 mb-4 p-3 bg-muted rounded-lg">
              <span className="text-sm font-medium">
                {selectedDiscrepancies.length} selected
              </span>
              <Button onClick={handleBulkResolve} size="sm" variant="outline">
                Bulk Resolve
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Discrepancies List */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b">
                <tr>
                  <th className="text-left p-4">
                    <Checkbox
                      checked={selectedDiscrepancies.length === filteredDiscrepancies.length && filteredDiscrepancies.length > 0}
                      onCheckedChange={handleSelectAll}
                    />
                  </th>
                  <th className="text-left p-4">Product</th>
                  <th className="text-left p-4">Type</th>
                  <th className="text-left p-4">Severity</th>
                  <th className="text-left p-4">Values</th>
                  <th className="text-left p-4">Difference</th>
                  <th className="text-left p-4">Status</th>
                  <th className="text-left p-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredDiscrepancies.map((discrepancy) => (
                  <tr key={discrepancy.id} className="border-b hover:bg-muted/50">
                    <td className="p-4">
                      <Checkbox
                        checked={selectedDiscrepancies.includes(discrepancy.id)}
                        onCheckedChange={(checked) => handleSelectDiscrepancy(discrepancy.id, checked as boolean)}
                      />
                    </td>
                    <td className="p-4">
                      <div>
                        <div className="font-medium">
                          {discrepancy.variant?.product?.title || 'Unknown Product'}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          SKU: {discrepancy.variant?.sku}
                        </div>
                        {discrepancy.supplier && (
                          <div className="text-sm text-muted-foreground">
                            Supplier: {discrepancy.supplier.name}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        {getTypeIcon(discrepancy.discrepancyType)}
                        <span className="text-sm">
                          {discrepancy.discrepancyType.replace('_', ' ')}
                        </span>
                      </div>
                    </td>
                    <td className="p-4">
                      <Badge variant={getSeverityColor(discrepancy.severity)}>
                        {discrepancy.severity}
                      </Badge>
                    </td>
                    <td className="p-4">
                      <div className="text-sm">
                        <div>Local: {discrepancy.localValue}</div>
                        <div>Supplier: {discrepancy.supplierValue}</div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="text-sm">
                        <div className={discrepancy.difference > 0 ? 'text-green-600' : 'text-red-600'}>
                          {discrepancy.difference > 0 ? '+' : ''}{discrepancy.difference}
                        </div>
                        <div className="text-muted-foreground">
                          {discrepancy.percentageDifference?.toFixed(1)}%
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <Badge variant={getStatusColor(discrepancy.status)}>
                        {discrepancy.status.replace('_', ' ')}
                      </Badge>
                    </td>
                    <td className="p-4">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedDiscrepancy(discrepancy);
                          setResolveDialogOpen(true);
                        }}
                        disabled={discrepancy.status === 'RESOLVED'}
                      >
                        Resolve
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredDiscrepancies.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No discrepancies found
            </div>
          )}
        </CardContent>
      </Card>

      {/* Resolve Dialog */}
      <Dialog open={resolveDialogOpen} onOpenChange={setResolveDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Resolve Discrepancy</DialogTitle>
            <DialogDescription>
              Choose how to resolve this discrepancy between local and supplier data.
            </DialogDescription>
          </DialogHeader>
          
          {selectedDiscrepancy && (
            <div className="space-y-4">
              <div className="p-4 border rounded-lg">
                <div className="font-medium mb-2">
                  {selectedDiscrepancy.variant?.product?.title}
                </div>
                <div className="text-sm text-muted-foreground space-y-1">
                  <div>Type: {selectedDiscrepancy.discrepancyType.replace('_', ' ')}</div>
                  <div>Local Value: {selectedDiscrepancy.localValue}</div>
                  <div>Supplier Value: {selectedDiscrepancy.supplierValue}</div>
                  <div>Difference: {selectedDiscrepancy.difference} ({selectedDiscrepancy.percentageDifference?.toFixed(1)}%)</div>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Resolution Action</Label>
                <Select value={resolutionData.resolutionAction} onValueChange={(value) => setResolutionData(prev => ({ ...prev, resolutionAction: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select resolution action" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ACCEPT_SUPPLIER">Accept Supplier Value</SelectItem>
                    <SelectItem value="KEEP_LOCAL">Keep Local Value</SelectItem>
                    <SelectItem value="MANUAL_REVIEW">Mark for Manual Review</SelectItem>
                    <SelectItem value="AUTO_RESOLVE">Auto Resolve</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Notes (Optional)</Label>
                <Textarea
                  value={resolutionData.notes}
                  onChange={(e) => setResolutionData(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Add notes about this resolution..."
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setResolveDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleResolveDiscrepancy}
              disabled={!resolutionData.resolutionAction}
            >
              Resolve
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
