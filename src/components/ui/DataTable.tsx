import { useMemo, useState } from 'react';
import { m, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowUp, Search } from 'lucide-react';
import { MOTION_DURATIONS, MOTION_EASINGS } from '../../lib/motion';

export interface ColumnDef<T> {
  key: string;
  header: string;
  sortable?: boolean;
  sortValue?: (row: T) => string | number;
  render: (row: T) => React.ReactNode;
}

interface DataTableProps<T extends { id: string }> {
  rows: T[];
  columns: ColumnDef<T>[];
  searchPlaceholder?: string;
  searchFilter?: (row: T, query: string) => boolean;
  pageSize?: number;
  selectable?: boolean;
  bulkActions?: (selectedIds: string[], clearSelection: () => void) => React.ReactNode;
  emptyTitle?: string;
  emptyMessage?: string;
}

export function DataTable<T extends { id: string }>({
  rows,
  columns,
  searchPlaceholder = 'Search table...',
  searchFilter,
  pageSize = 8,
  selectable = false,
  bulkActions,
  emptyTitle = 'No matching records',
  emptyMessage = 'Try adjusting your search or filters.',
}: DataTableProps<T>) {
  const shouldReduceMotion = useReducedMotion();
  const [query, setQuery] = useState('');
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || !searchFilter) return rows;
    return rows.filter((r) => searchFilter(r, q));
  }, [rows, query, searchFilter]);

  const sorted = useMemo(() => {
    if (!sortKey) return filtered;
    const col = columns.find((c) => c.key === sortKey);
    if (!col?.sortValue) return filtered;
    const fn = col.sortValue;
    return [...filtered].sort((a, b) => {
      const va = fn(a);
      const vb = fn(b);
      if (va < vb) return sortDir === 'asc' ? -1 : 1;
      if (va > vb) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filtered, sortKey, sortDir, columns]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageRows = sorted.slice((safePage - 1) * pageSize, safePage * pageSize);

  const toggleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const toggleAllOnPage = () => {
    const pageIds = pageRows.map((r) => r.id);
    const allSelected = pageIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  const toggleOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-4">
      {(searchFilter || (selectable && selectedIds.length > 0)) && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {searchFilter && (
            <div className="relative max-w-sm w-full">
              <Search
                className="w-4 h-4 text-[#545d68] absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder={searchPlaceholder}
                className="input-plain w-full pl-9 pr-3 py-2"
              />
            </div>
          )}

          {selectable && selectedIds.length > 0 && bulkActions && (
            <div className="flex items-center gap-3 bg-[#f0f2f9] px-4 py-2 rounded-[4px] border border-[#000000]">
              <span className="type-ui-small text-[#000000]">
                {selectedIds.length} selected
              </span>
              {bulkActions(selectedIds, () => setSelectedIds([]))}
            </div>
          )}
        </div>
      )}

      <div className="rounded-[16px] border border-[#000000] bg-[#ffffff] overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#000000] bg-[#f0f2f9]">
              {selectable && (
                <th className="py-3.5 px-4 w-10">
                  <input
                    type="checkbox"
                    aria-label="Select all rows on page"
                    checked={
                      pageRows.length > 0 &&
                      pageRows.every((r) => selectedIds.includes(r.id))
                    }
                    onChange={toggleAllOnPage}
                    className="accent-[#000000] w-4 h-4"
                  />
                </th>
              )}
              {columns.map((col) => (
                <th key={col.key} className="py-3.5 px-4 type-body-strong text-[#000000]">
                  {col.sortable && col.sortValue ? (
                    <button
                      type="button"
                      onClick={() => toggleSort(col.key)}
                      className="inline-flex items-center gap-1.5 cursor-pointer hover:underline"
                    >
                      <span>{col.header}</span>
                      {sortKey === col.key &&
                        (sortDir === 'asc' ? (
                          <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                        ))}
                    </button>
                  ) : (
                    col.header
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#000000] type-body-md">
            {pageRows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (selectable ? 1 : 0)}
                  className="py-12 px-4 text-center space-y-1"
                >
                  <p className="type-body-strong text-[#000000]">{emptyTitle}</p>
                  <p className="type-ui-md text-[#545d68]">{emptyMessage}</p>
                </td>
              </tr>
            ) : (
              pageRows.map((row, idx) => (
                <m.tr
                  key={`${safePage}-${row.id}`}
                  initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: shouldReduceMotion ? MOTION_DURATIONS.fast : MOTION_DURATIONS.normal,
                    delay: shouldReduceMotion ? 0 : idx * 0.035,
                    ease: MOTION_EASINGS.out,
                  }}
                  className="hover:bg-[#f0f2f9]/60"
                >
                  {selectable && (
                    <td className="py-3.5 px-4">
                      <input
                        type="checkbox"
                        aria-label={`Select row ${row.id}`}
                        checked={selectedIds.includes(row.id)}
                        onChange={() => toggleOne(row.id)}
                        className="accent-[#000000] w-4 h-4"
                      />
                    </td>
                  )}
                  {columns.map((col) => (
                    <td key={col.key} className="py-3.5 px-4 align-top">
                      {col.render(row)}
                    </td>
                  ))}
                </m.tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="type-caption text-[#545d68]">
            Page {safePage} of {totalPages} ({sorted.length} records)
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="button-nav-pill-outlined !py-1.5 !px-4 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="button-nav-pill-outlined !py-1.5 !px-4 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
