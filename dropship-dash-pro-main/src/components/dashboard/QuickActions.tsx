import { Plus, RefreshCw, Download, Upload } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export function QuickActions() {
  const actions = [
    {
      label: "Add Supplier",
      icon: Plus,
      variant: "default" as const,
      onClick: () => console.log("Add supplier")
    },
    {
      label: "Sync Inventory",
      icon: RefreshCw,
      variant: "secondary" as const,
      onClick: () => console.log("Sync inventory")
    },
    {
      label: "Export Data",
      icon: Download,
      variant: "outline" as const,
      onClick: () => console.log("Export data")
    },
    {
      label: "Import Orders",
      icon: Upload,
      variant: "outline" as const,
      onClick: () => console.log("Import orders")
    }
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Quick Actions</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {actions.map((action, index) => (
          <Button
            key={index}
            variant={action.variant}
            onClick={action.onClick}
            className="justify-start h-auto py-3 px-4"
          >
            <action.icon className="w-4 h-4 mr-2 flex-shrink-0" />
            <span className="truncate">{action.label}</span>
          </Button>
        ))}
      </CardContent>
    </Card>
  )
}