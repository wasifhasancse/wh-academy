import LoadingSpinner from "@/components/Common/LoadingSpinner";

export default function DashboardLoading() {
  return (
    <div className="flex min-h-[55vh] items-center justify-center p-8">
      <LoadingSpinner label="Loading dashboard..." />
    </div>
  );
}
