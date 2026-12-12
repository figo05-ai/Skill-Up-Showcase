import type { ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Inbox } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useI18n } from '@/i18n/useI18n';

export interface DataTableColumn<T> {
  key: string;
  header: ReactNode;
  cell: (row: T) => ReactNode;
  className?: string;
  headerClassName?: string;
  align?: 'start' | 'end' | 'center';
}

interface DataTableProps<T> {
  columns: Array<DataTableColumn<T>>;
  rows: T[];
  rowKey: (row: T) => string;
  caption: string;
  rowClassName?: (row: T) => string | undefined;
  onRowClick?: (row: T) => void;
  minWidth?: string;
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  caption,
  rowClassName,
  onRowClick,
  minWidth = '760px',
}: DataTableProps<T>) {
  return (
    <div className="table-scroll">
      <table className="table-base" style={{ minWidth }}>
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={cn(
                  column.align === 'end' && 'text-end',
                  column.align === 'center' && 'text-center',
                  column.headerClassName,
                )}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={rowKey(row)}
              className={cn(
                onRowClick && 'cursor-pointer focus-within:bg-brand-50/40',
                rowClassName?.(row),
              )}
              onClick={
                onRowClick
                  ? (event) => {
                      const target = event.target as HTMLElement;
                      if (target.closest('button, a, input, select, label')) return;
                      onRowClick(row);
                    }
                  : undefined
              }
            >
              {columns.map((column) => (
                <td
                  key={column.key}
                  className={cn(
                    column.align === 'end' && 'text-end',
                    column.align === 'center' && 'text-center',
                    column.className,
                  )}
                >
                  {column.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  itemLabel?: string;
}

export function Pagination({ page, pageSize, total, onPageChange, itemLabel }: PaginationProps) {
  const { t, isRtl, number } = useI18n();
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(total, page * pageSize);
  const pages = new Set<number>([1, pageCount, page - 1, page, page + 1]);
  const visible = [...pages].filter((value) => value >= 1 && value <= pageCount).sort((a, b) => a - b);

  return (
    <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-slate-500">
        {t('common.showing')} <span className="font-semibold text-slate-700">{number(start)}–{number(end)}</span>{' '}
        {t('common.of')} <span className="font-semibold text-slate-700">{number(total)}</span>{' '}
        {itemLabel ?? t('common.results')}
      </p>
      <nav className="flex items-center gap-1" aria-label="Pagination">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="inline-flex size-8 items-center justify-center rounded-lg border border-line bg-white text-slate-600 transition-colors hover:bg-slate-50 disabled:pointer-events-none disabled:opacity-40"
          aria-label={t('common.previous')}
        >
          {isRtl ? <ChevronRight className="size-4" /> : <ChevronLeft className="size-4" />}
        </button>
        {visible.map((value, index) => {
          const previous = visible[index - 1];
          const gap = previous != null && value - previous > 1;
          return (
            <span key={value} className="flex items-center gap-1">
              {gap ? <span className="px-1 text-xs text-slate-500">…</span> : null}
              <button
                type="button"
                onClick={() => onPageChange(value)}
                aria-current={value === page ? 'page' : undefined}
                className={cn(
                  'inline-flex size-8 items-center justify-center rounded-lg border text-xs font-semibold tabular-nums transition-colors',
                  value === page
                    ? 'border-brand-600 bg-brand-600 text-white'
                    : 'border-line bg-white text-slate-600 hover:bg-slate-50',
                )}
              >
                {number(value)}
              </button>
            </span>
          );
        })}
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= pageCount}
          className="inline-flex size-8 items-center justify-center rounded-lg border border-line bg-white text-slate-600 transition-colors hover:bg-slate-50 disabled:pointer-events-none disabled:opacity-40"
          aria-label={t('common.next')}
        >
          {isRtl ? <ChevronLeft className="size-4" /> : <ChevronRight className="size-4" />}
        </button>
      </nav>
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
  compact?: boolean;
}

export function EmptyState({ title, description, action, icon, compact = false }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center px-6 text-center', compact ? 'py-10' : 'py-16')}>
      <div className="relative mb-4">
        <span className="dotted-canvas absolute -inset-4 rounded-full opacity-60" aria-hidden="true" />
        <span className="relative inline-flex size-12 items-center justify-center rounded-2xl border border-line bg-white text-slate-500 shadow-sm">
          {icon ?? <Inbox className="size-5" aria-hidden="true" />}
        </span>
      </div>
      <h3 className="text-sm font-bold text-ink">{title}</h3>
      {description ? <p className="mt-1 max-w-sm text-xs leading-5 text-slate-500">{description}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
