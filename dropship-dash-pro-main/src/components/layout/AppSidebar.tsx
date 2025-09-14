import { useState } from "react"
import { LayoutDashboard, Users, Package, ShoppingCart, Webhook, FileText, ChevronDown, LogOut, RefreshCw } from "lucide-react"
import { NavLink, useLocation } from "react-router-dom"
import { useAuth } from "@/hooks/useAuth"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"

const menuItems = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard },
  { title: "Suppliers", url: "/suppliers", icon: Users },
  { title: "Inventory", url: "/inventory", icon: Package },
  { title: "Inventory Sync", url: "/inventory-sync", icon: RefreshCw },
  { title: "Orders", url: "/orders", icon: ShoppingCart },
  { title: "Webhooks", url: "/webhooks", icon: Webhook },
  { title: "Audit Logs", url: "/logs", icon: FileText },
]

export function AppSidebar() {
  const { state } = useSidebar()
  const location = useLocation()
  const currentPath = location.pathname
  const isCollapsed = state === "collapsed"
  const { logout, user } = useAuth()

  const isActive = (path: string) => {
    if (path === "/") {
      return currentPath === "/"
    }
    return currentPath.startsWith(path)
  }

  const getNavCls = ({ isActive }: { isActive: boolean }) =>
    isActive 
      ? "bg-sidebar-primary text-sidebar-primary-foreground font-medium shadow-sm" 
      : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors"

  const renderMenuItem = (item: typeof menuItems[0]) => {
    const menuItem = (
      <NavLink 
        to={item.url} 
        end={item.url === "/"}
        className={({ isActive }) => 
          cn(
            "w-full flex items-center gap-3 rounded-lg transition-all duration-200",
            isCollapsed 
              ? "px-2 py-2 justify-center" 
              : "px-3 py-2.5",
            getNavCls({ isActive })
          )
        }
      >
        <item.icon className="w-5 h-5 flex-shrink-0" />
        {!isCollapsed && (
          <span className="font-medium truncate">{item.title}</span>
        )}
      </NavLink>
    )

    if (isCollapsed) {
      return (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              {menuItem}
            </TooltipTrigger>
            <TooltipContent side="right" className="ml-2">
              {item.title}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      )
    }

    return menuItem
  }

  return (
    <Sidebar className={cn(
      "transition-all duration-300 ease-in-out",
      isCollapsed ? "w-16" : "w-64"
    )} collapsible="icon">
      <SidebarContent className="bg-sidebar border-r border-sidebar-border">
        {/* Header */}
        <div className={cn("py-4", isCollapsed ? "px-2" : "px-6")}>
          <div className={cn(
            "flex items-center gap-3",
            isCollapsed ? "justify-center" : "justify-start"
          )}>
            <div className={cn(
              "w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center flex-shrink-0",
              isCollapsed && "mx-auto shadow-sm"
            )}>
              <Package className="w-4 h-4 text-white" />
            </div>
            {!isCollapsed && (
              <div className="min-w-0">
                <h2 className="text-lg font-bold text-sidebar-foreground">DropAdmin</h2>
                <p className="text-xs text-sidebar-foreground/70">Admin Dashboard</p>
              </div>
            )}
          </div>
        </div>

        {/* Separator */}
        {!isCollapsed && (
          <div className="px-6 pb-2">
            <div className="h-px bg-sidebar-border/50" />
          </div>
        )}

        {/* Navigation Menu */}
        <SidebarGroup>
          <SidebarGroupLabel className={cn(
            "text-sidebar-foreground/60 py-2 text-xs font-medium uppercase tracking-wider",
            isCollapsed ? "px-2 text-center" : "px-6"
          )}>
            {isCollapsed ? "MENU" : "Main Menu"}
          </SidebarGroupLabel>
          <SidebarGroupContent className={isCollapsed ? "px-2" : "px-3"}>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild className={cn(
                    "mb-1",
                    isCollapsed ? "mb-2" : "mb-1"
                  )}>
                    {renderMenuItem(item)}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* User Info and Logout */}
        <div className={cn(
          "mt-auto border-t border-sidebar-border",
          isCollapsed ? "px-2 py-4" : "px-6 py-4"
        )}>
          {!isCollapsed && user && (
            <div className="mb-3">
              <p className="text-sm font-medium text-sidebar-foreground truncate">{user.email}</p>
              <p className="text-xs text-sidebar-foreground/70 capitalize">{user.role}</p>
            </div>
          )}
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={logout}
                  className={cn(
                    "w-full text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                    isCollapsed 
                      ? "px-2 py-2 justify-center" 
                      : "justify-start"
                  )}
                >
                  <LogOut className="w-5 h-5" />
                  {!isCollapsed && <span className="ml-3">Logout</span>}
                </Button>
              </TooltipTrigger>
              {isCollapsed && (
                <TooltipContent side="right" className="ml-2">
                  Logout
                </TooltipContent>
              )}
            </Tooltip>
          </TooltipProvider>
        </div>
      </SidebarContent>
    </Sidebar>
  )
}