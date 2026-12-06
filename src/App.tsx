import { lazy } from "react";
import { Loader2 } from "lucide-react";
import { Route, Routes } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { SetupNotice } from "@/components/layout/SetupNotice";
import { BranchProvider } from "@/context/BranchContext";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { RealtimeProvider } from "@/context/RealtimeProvider";
import { isSupabaseConfigured } from "@/lib/supabase";
import { LoginPage } from "@/pages/LoginPage";

const DashboardPage = lazy(() =>
  import("@/pages/DashboardPage").then((module) => ({
    default: module.DashboardPage,
  })),
);
const InventoryPage = lazy(() =>
  import("@/pages/InventoryPage").then((module) => ({
    default: module.InventoryPage,
  })),
);
const StockInPage = lazy(() =>
  import("@/pages/StockInPage").then((module) => ({
    default: module.StockInPage,
  })),
);
const DailyUsagePage = lazy(() =>
  import("@/pages/DailyUsagePage").then((module) => ({
    default: module.DailyUsagePage,
  })),
);
const RecipesAuditPage = lazy(() =>
  import("@/pages/RecipesAuditPage").then((module) => ({
    default: module.RecipesAuditPage,
  })),
);
const ReportsPage = lazy(() =>
  import("@/pages/ReportsPage").then((module) => ({
    default: module.ReportsPage,
  })),
);
const NotFoundPage = lazy(() =>
  import("@/pages/NotFoundPage").then((module) => ({
    default: module.NotFoundPage,
  })),
);

function SessionLoading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-cream-50 px-4">
      <img
        src="/logo.png"
        alt="J.Crescent Cafe & Eatery"
        className="h-14 w-14 rounded-2xl bg-espresso-900 object-contain p-1 shadow-card"
      />
      <div className="flex items-center gap-2 text-sm text-espresso-500">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        Checking your session…
      </div>
    </div>
  );
}

function AuthenticatedApp() {
  return (
    <BranchProvider>
      <RealtimeProvider>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="inventory" element={<InventoryPage />} />
            <Route path="stock-in" element={<StockInPage />} />
            <Route path="usage" element={<DailyUsagePage />} />
            <Route path="recipes" element={<RecipesAuditPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </RealtimeProvider>
    </BranchProvider>
  );
}

function AuthGate() {
  const { session, loading } = useAuth();

  if (loading) return <SessionLoading />;
  if (!session) return <LoginPage />;

  return <AuthenticatedApp />;
}

export default function App() {
  if (!isSupabaseConfigured) return <SetupNotice />;

  return (
    <AuthProvider>
      <AuthGate />
    </AuthProvider>
  );
}
