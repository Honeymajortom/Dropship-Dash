import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { AuthProvider } from "@/hooks/useAuth";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Suppliers from "./pages/Suppliers";
import Orders from "./pages/Orders";
import Inventory from "./pages/Inventory";
import InventorySync from "./pages/InventorySync";
import Webhooks from "./pages/Webhooks";
import AuditLogs from "./pages/AuditLogs";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => {
  console.log('🚀 App component rendering...');
  
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              {/* Public routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              
              {/* Protected routes - redirect to login if not authenticated */}
              <Route path="/" element={
                <ProtectedRoute>
                  <ErrorBoundary>
                    <AppLayout>
                      <Dashboard />
                    </AppLayout>
                  </ErrorBoundary>
                </ProtectedRoute>
              } />
              <Route path="/suppliers" element={
                <ProtectedRoute>
                  <ErrorBoundary>
                    <AppLayout>
                      <Suppliers />
                    </AppLayout>
                  </ErrorBoundary>
                </ProtectedRoute>
              } />
              <Route path="/orders" element={
                <ProtectedRoute>
                  <ErrorBoundary>
                    <AppLayout>
                      <Orders />
                    </AppLayout>
                  </ErrorBoundary>
                </ProtectedRoute>
              } />
              <Route path="/inventory" element={
                <ProtectedRoute>
                  <ErrorBoundary>
                    <AppLayout>
                      <Inventory />
                    </AppLayout>
                  </ErrorBoundary>
                </ProtectedRoute>
              } />
              <Route path="/inventory-sync" element={
                <ProtectedRoute>
                  <ErrorBoundary>
                    <AppLayout>
                      <InventorySync />
                    </AppLayout>
                  </ErrorBoundary>
                </ProtectedRoute>
              } />
              <Route path="/webhooks" element={
                <ProtectedRoute>
                  <ErrorBoundary>
                    <AppLayout>
                      <Webhooks />
                    </AppLayout>
                  </ErrorBoundary>
                </ProtectedRoute>
              } />
              <Route path="/logs" element={
                <ProtectedRoute>
                  <ErrorBoundary>
                    <AppLayout>
                      <AuditLogs />
                    </AppLayout>
                  </ErrorBoundary>
                </ProtectedRoute>
              } />
              
              {/* Catch all route */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
};

export default App;
