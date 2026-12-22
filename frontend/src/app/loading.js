import LoadingSpinner from "@/components/Common/LoadingSpinner";

export default function GlobalLoading() {
  return (
    <div className="container-custom flex min-h-[55vh] items-center justify-center py-20">
      <LoadingSpinner label="Loading WH Academy..." />
    </div>
  );
}
