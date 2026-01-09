import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import Layout from "@/components/layout/Layout";
import LoginPage from "@/components/auth/LoginPage";
import Dashboard from "@/pages/Dashboard";
import Branches from "@/pages/Branches";
import BranchView from "@/pages/BranchView";
import CashNorms from "@/pages/CashNorms";
import { CashNormsUpload, CashNormsView } from "@/components/cash-norms";
import Scorecard from "@/pages/Scorecard";
import ScoringMaster from "@/pages/ScoringMaster";
import States from "@/pages/States";
import Cities from "@/pages/Cities";
import Employees from "@/pages/Employees";
import AuditLogs from "@/pages/AuditLogs";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider defaultTheme="system" storageKey="audit-crm-theme">
      <TooltipProvider>
        <AuthProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<LoginPage />} />
            
            {/* Protected Routes */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route 
                path="dashboard" 
                element={
                  <ProtectedRoute allowedRoles={['admin', 'employee', 'super_admin']}>
                    <Dashboard />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="branches" 
                element={
                  <ProtectedRoute allowedRoles={['admin', 'employee', 'super_admin']}>
                    <Branches />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="branches/:id" 
                element={
                  <ProtectedRoute allowedRoles={['admin', 'employee', 'super_admin']}>
                    <BranchView />
                  </ProtectedRoute>
                } 
              />
              <Route
                path="cash-norms"
                element={
                  <ProtectedRoute allowedRoles={['admin', 'employee', 'super_admin']}>
                    <CashNorms />
                  </ProtectedRoute>
                }
              />
              <Route
                path="cash-norms/upload"
                element={
                  <ProtectedRoute allowedRoles={['admin', 'employee', 'super_admin']}>
                    <CashNormsUpload />
                  </ProtectedRoute>
                }
              />
              <Route
                path="cash-norms/:id"
                element={
                  <ProtectedRoute allowedRoles={['admin', 'employee', 'super_admin']}>
                    <CashNormsView />
                  </ProtectedRoute>
                }
              />
              <Route 
                path="states" 
                element={
                  <ProtectedRoute allowedRoles={['admin', 'super_admin']}>
                    <States />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="cities" 
                element={
                  <ProtectedRoute allowedRoles={['admin', 'super_admin']}>
                    <Cities />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="employees" 
                element={
                  <ProtectedRoute allowedRoles={['admin', 'super_admin']}>
                    <Employees />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="audit-logs" 
                element={
                  <ProtectedRoute allowedRoles={['admin', 'super_admin']}>
                    <AuditLogs />
                  </ProtectedRoute>
                } 
              />
              <Route
                path="scoring-master"
                element={
                  <ProtectedRoute allowedRoles={['admin', 'super_admin']}>
                    <ScoringMaster />
                  </ProtectedRoute>
                }
              />
              <Route
                path="scorecard"
                element={
                  <ProtectedRoute allowedRoles={['admin', 'employee', 'super_admin']}>
                    <Scorecard />
                  </ProtectedRoute>
                }
              />
              {/** Settings & Profile removed as not required */}
            </Route>
            
            {/* Catch-all */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
