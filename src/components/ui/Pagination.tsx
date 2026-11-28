import { PaginationMeta } from '../../types/api';

interface PaginationProps {
  meta: PaginationMeta | null;
  onPageChange: (page: number) => void;
  disabled?: boolean;
  label: string;
}

export function Pagination({ meta, onPageChange, disabled, label }: PaginationProps) {
  if (!meta) return null;

  const totalPages = Math.max(meta.totalPages, 1);

  return (
    <nav className="pagination" aria-label={label}>
      <button
        type="button"
        disabled={disabled || meta.page <= 1}
        onClick={() => onPageChange(meta.page - 1)}
      >
        Previous
      </button>
      <span>
        Page {meta.page} of {totalPages} ({meta.total} total)
      </span>
      <button
        type="button"
        disabled={disabled || meta.page >= totalPages}
        onClick={() => onPageChange(meta.page + 1)}
      >
        Next
      </button>
    </nav>
  );
}
