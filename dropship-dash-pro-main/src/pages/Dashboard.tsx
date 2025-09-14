import { Package, Users, ShoppingCart, AlertTriangle, TrendingUp, TrendingDown, DollarSign } from "lucide-react"
import { MetricCard } from "@/components/dashboard/MetricCard"
import { QuickActions } from "@/components/dashboard/QuickActions"
import { RecentActivity } from "@/components/dashboard/RecentActivity"
import { useDashboard } from "@/hooks/useDashboard"
import { Skeleton } from "@/components/ui/skeleton"

export default function Dashboard() {
  const { metrics, recentOrders, recentProducts, isLoading, error, refetch } = useDashboard();

  // Debug logging
  console.log('📊 Dashboard render:', {
    metrics,
    recentOrders: recentOrders.length,
    recentProducts: recentProducts.length,
    isLoading,
    error
  });

  if (error) {
    return (
      <div className="space-y-6">
        <div className="text-center py-8">
          <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-foreground mb-2">Error Loading Dashboard</h2>
          <p className="text-muted-foreground mb-4">{error}</p>
          <button 
            onClick={refetch}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Welcome back! Here's what's happening with your dropshipping business.
        </p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {isLoading ? (
          // Loading skeletons
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-16" />
              <Skeleton className="h-3 w-32" />
            </div>
          ))
        ) : (
          <>
            <MetricCard
              title="Total Orders"
              value={metrics.totalOrders}
              icon={ShoppingCart}
              trend={{ value: metrics.pendingOrders, label: "pending", isPositive: metrics.pendingOrders > 0 }}
              variant="default"
            />
            
            <MetricCard
              title="Active Users"
              value={metrics.activeUsers}
              icon={Users}
              trend={{ value: 0, label: "total registered", isPositive: true }}
              variant="success"
            />
            
            <MetricCard
              title="Total Revenue"
              value={`₹${metrics.totalRevenue.toLocaleString()}`}
              icon={DollarSign}
              trend={{ value: 0, label: "this month", isPositive: true }}
              variant="success"
            />
            
            <MetricCard
              title="Products"
              value={metrics.lowStockProducts}
              icon={Package}
              trend={{ value: 0, label: "in catalog", isPositive: true }}
              variant="default"
            />
          </>
        )}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <QuickActions />
        </div>
        
        <div className="lg:col-span-2">
          <RecentActivity 
            recentOrders={recentOrders}
            recentProducts={recentProducts}
            isLoading={isLoading}
          />
        </div>
      </div>
    </div>
  )
}