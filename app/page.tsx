"use client";
import Dashboard from "@/components/Dashboard";
import DashboardSkeleton from "@/components/DashboardSkeleton";
import useSWR from "swr";
import { useAuthRedirect } from "@/app/hooks/useAuthRedirect";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function Home() {
  const { session, status } = useAuthRedirect();

  const { data: stats, error: statsError } = useSWR(session ? "/api/stats" : null, fetcher);
  const { data: recentOrders, error: recentOrdersError } = useSWR(
    session ? "/api/orders?recent=true" : null,
    fetcher
  );

  if (status === "loading") {
    return <DashboardSkeleton />;
  }

  if (!session) {
    return null; // Redirect handled by hook
  }

  if (statsError || recentOrdersError) {
    return <div>Failed to load</div>;
  }

  if (!stats || !recentOrders) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-gray-900">Dashboard</h1>
          
        </div>
      </div>
      <Dashboard
        stats={stats}
        recentOrders={recentOrders}
        statsError={statsError}
        recentOrdersError={recentOrdersError}
      />
    </div>
  );
}
