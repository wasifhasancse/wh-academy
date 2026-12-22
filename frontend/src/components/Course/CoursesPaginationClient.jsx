"use client";

import { useRouter, useSearchParams } from "next/navigation";
import Pagination from "@/components/Common/Pagination";

export default function CoursesPaginationClient({ page, totalPages }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const handlePageChange = (nextPage) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(nextPage));
    router.push(`/courses?${params.toString()}`);
  };

  return (
    <Pagination
      page={page}
      totalPages={totalPages}
      onPageChange={handlePageChange}
    />
  );
}
