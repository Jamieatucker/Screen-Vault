"use client";

import { useId } from "react";
import { Button } from "@/components/atoms/Button";
import { PAGE_SIZES, parsePageSize, type PageSize } from "@/lib/pagination";

interface ListPagerProps {
  page: number;
  pageCount: number;
  total: number;
  pageSize: PageSize;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: PageSize) => void;
}

export function ListPager({
  page,
  pageCount,
  total,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: ListPagerProps) {
  const pageSizeId = useId();

  if (total <= 0) {
    return null;
  }

  return (
    <div className="vault-pager grid grid-cols-1 items-center justify-items-center gap-3 sm:grid-cols-[1fr_auto_1fr] sm:justify-items-stretch">
      <label
        htmlFor={pageSizeId}
        className="flex flex-col items-center text-sm text-lions-silver sm:flex-row sm:items-center sm:justify-self-start"
      >
        Entries per page
        <select
          id={pageSizeId}
          className="mt-1 min-h-11 w-28 rounded-lg border border-lions-silver bg-lions-navy px-3 text-center text-base text-lions-white sm:ml-2 sm:mt-0 sm:w-auto sm:text-left"
          value={pageSize}
          onChange={(event) => onPageSizeChange(parsePageSize(event.target.value))}
        >
          {PAGE_SIZES.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
      </label>
      <div className="grid w-full max-w-sm grid-cols-[1fr_auto_1fr] items-center gap-2 justify-self-center sm:w-auto">
        <Button
          variant="ghost"
          className="vault-press justify-self-end"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
        >
          Previous
        </Button>
        <p className="min-w-28 text-center text-sm text-lions-silver">
          Page {page} of {pageCount}
          <span className="block text-xs">{total} titles</span>
        </p>
        <Button
          variant="ghost"
          className="vault-press justify-self-start"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= pageCount}
        >
          Next
        </Button>
      </div>
      <div className="hidden sm:block" aria-hidden="true" />
    </div>
  );
}
