import { useState } from "react"
import { Eye, RefreshCw, X, CheckCircle, Clock, AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { StatusBadge } from "@/components/ui/status-badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface Order {
  id: string
  orderNumber: string
  customer: string
  supplier: string
  items: number
  total: number
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'failed'
  createdAt: string
}

const mockOrders: Order[] = [
  {
    id: "1",
    orderNumber: "ORD-2024-001",
    customer: "John Smith",
    supplier: "AliExpress Supplier Co",
    items: 3,
    total: 89.99,
    status: "pending",
    createdAt: "2024-01-15"
  },
  {
    id: "2",
    orderNumber: "ORD-2024-002", 
    customer: "Sarah Johnson",
    supplier: "Dropship Mega Store",
    items: 1,
    total: 34.50,
    status: "confirmed",
    createdAt: "2024-01-15"
  },
  {
    id: "3",
    orderNumber: "ORD-2024-003",
    customer: "Mike Chen",
    supplier: "Fashion Direct Wholesale",
    items: 2,
    total: 156.00,
    status: "shipped",
    createdAt: "2024-01-14"
  },
  {
    id: "4",
    orderNumber: "ORD-2024-004",
    customer: "Emma Wilson",
    supplier: "Global Electronics Hub",
    items: 1,
    total: 299.99,
    status: "failed",
    createdAt: "2024-01-14"
  }
]

const statusConfig = {
  pending: { variant: 'pending' as const, icon: Clock },
  confirmed: { variant: 'synced' as const, icon: CheckCircle },
  shipped: { variant: 'active' as const, icon: CheckCircle },
  delivered: { variant: 'synced' as const, icon: CheckCircle },
  failed: { variant: 'failed' as const, icon: AlertTriangle }
}

export default function Orders() {
  console.log('📦 Orders page rendering...');
  
  const [orders, setOrders] = useState(mockOrders)
  const [statusFilter, setStatusFilter] = useState<string>("all")

  const filteredOrders = statusFilter === "all" 
    ? orders 
    : orders.filter(order => order.status === statusFilter)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Orders</h1>
          <p className="text-muted-foreground mt-1">
            Track and manage dropship orders from suppliers.
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Orders</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="confirmed">Confirmed</SelectItem>
              <SelectItem value="shipped">Shipped</SelectItem>
              <SelectItem value="delivered">Delivered</SelectItem>
              <SelectItem value="failed">Failed</SelectItem>
            </SelectContent>
          </Select>
          
          <Button variant="outline">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Dropship Orders</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Supplier</TableHead>
                <TableHead>Items</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="w-[120px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredOrders.map((order) => {
                const config = statusConfig[order.status]
                const Icon = config.icon
                
                return (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium">
                      {order.orderNumber}
                    </TableCell>
                    <TableCell>{order.customer}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {order.supplier}
                    </TableCell>
                    <TableCell>{order.items}</TableCell>
                    <TableCell>${order.total.toFixed(2)}</TableCell>
                    <TableCell>
                      <StatusBadge variant={config.variant} className="gap-1">
                        <Icon className="w-3 h-3" />
                        {order.status}
                      </StatusBadge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {order.createdAt}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="sm">
                          <Eye className="w-4 h-4" />
                        </Button>
                        {order.status === 'pending' && (
                          <>
                            <Button variant="ghost" size="sm">
                              <RefreshCw className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <X className="w-4 h-4" />
                            </Button>
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}