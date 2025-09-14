import { CheckCircle, AlertTriangle, XCircle, Clock, Package, ShoppingCart } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Skeleton } from "@/components/ui/skeleton"
import { formatDistanceToNow } from "date-fns"

interface RecentActivityProps {
  recentOrders: any[];
  recentProducts: any[];
  isLoading: boolean;
}

const getOrderStatusConfig = (status: string) => {
  switch (status) {
    case 'PAID':
    case 'SHIPPED':
    case 'DELIVERED':
      return { icon: CheckCircle, variant: 'synced' as const, label: 'Completed' };
    case 'PENDING':
      return { icon: Clock, variant: 'pending' as const, label: 'Pending' };
    case 'CANCELLED':
    case 'REFUNDED':
      return { icon: XCircle, variant: 'failed' as const, label: status };
    default:
      return { icon: Clock, variant: 'pending' as const, label: status };
  }
};

const getProductStatusConfig = (status: string) => {
  switch (status) {
    case 'PUBLISHED':
      return { icon: CheckCircle, variant: 'synced' as const, label: 'Published' };
    case 'DRAFT':
      return { icon: Clock, variant: 'pending' as const, label: 'Draft' };
    default:
      return { icon: Clock, variant: 'pending' as const, label: status };
  }
};

export function RecentActivity({ recentOrders, recentProducts, isLoading }: RecentActivityProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Recent Activity</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-start gap-3 p-3 rounded-lg border border-border/50">
              <Skeleton className="w-4 h-4 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-3 w-20" />
              </div>
              <Skeleton className="h-6 w-16" />
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  // Combine recent orders and products for activity feed
  const activities = [
    ...recentOrders.map(order => ({
      id: `order-${order.id}`,
      type: 'order' as const,
      action: 'Order created',
      entity: `Order #${order.id}`,
      timestamp: order.createdAt,
      status: order.status,
      amount: order.total
    })),
    ...recentProducts.map(product => ({
      id: `product-${product.id}`,
      type: 'product' as const,
      action: 'Product updated',
      entity: product.title,
      timestamp: product.updatedAt,
      status: product.status
    }))
  ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
   .slice(0, 8);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Recent Activity</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {activities.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Package className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>No recent activity</p>
          </div>
        ) : (
          activities.map((activity) => {
            const config = activity.type === 'order' 
              ? getOrderStatusConfig(activity.status)
              : getProductStatusConfig(activity.status);
            
            const Icon = config.icon;
            const timeAgo = formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true });
            
            return (
              <div key={activity.id} className="flex items-start gap-3 p-3 rounded-lg border border-border/50 hover:bg-muted/30 transition-colors">
                <div className="flex-shrink-0">
                  <Icon className="w-4 h-4 text-muted-foreground mt-0.5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground">
                    {activity.action}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {activity.entity}
                    {activity.type === 'order' && activity.amount && (
                      <span className="ml-2 font-medium text-foreground">
                        (₹{activity.amount})
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {timeAgo}
                  </p>
                </div>
                <StatusBadge variant={config.variant} className="flex-shrink-0">
                  {config.label}
                </StatusBadge>
              </div>
            )
          })
        )}
      </CardContent>
    </Card>
  )
}