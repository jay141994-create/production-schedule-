import { useMemo, useState } from 'react';
import { DataGrid } from 'react-data-grid';
import 'react-data-grid/lib/styles.css';
import { useProgramEntries } from '../hooks/useProgramEntries';
import { buildColumns } from '../lib/scheduleColumns';
import { exportToExcel } from '../lib/exportExcel';
import { BASE_COLUMN_KEYS, HIDDEN_COLUMN_KEYS, STATUS_COLUMN_KEYS, COLUMN_LABELS } from '../lib/scheduleColumns';
import StatusBadge from '../components/StatusBadge';
import type { ProgramEntry } from '../types';

export default function ProductionSchedule() {
  const { entries, loading, error } = useProgramEntries();
  const [showProgress, setShowProgress] = useState(false);
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return entries;
    return entries.filter((row) =>
      [row.job_number, row.program_name, row.material, row.target_finish_date]
        .join(' ')
        .toLowerCase()
        .includes(term)
    );
  }, [entries, search]);

  const columns = useMemo(
    () =>
      buildColumns(showProgress, (row, key) => (
        <StatusBadge status={row[key] as ProgramEntry['cut_status']} />
      )),
    [showProgress]
  );

  function handleExport() {
    const keys = [...BASE_COLUMN_KEYS, ...(showProgress ? HIDDEN_COLUMN_KEYS : []), ...STATUS_COLUMN_KEYS];
    exportToExcel(
      filtered,
      keys.map((key) => ({ key, header: COLUMN_LABELS[key] ?? key })),
      'Production Schedule.xlsx',
      'Production Schedule'
    );
  }

  return (
    <div className="flex h-full flex-col px-4 py-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-gray-900">Production Schedule</h1>
        <div className="flex items-center gap-3">
          <input
            type="text"
            placeholder="Search job #, program, material…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded-md border border-gray-300 px-3 py-1.5 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          <label className="flex items-center gap-1.5 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={showProgress}
              onChange={(e) => setShowProgress(e.target.checked)}
            />
            Show progress columns
          </label>
          <button
            onClick={handleExport}
            className="rounded-md bg-green-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-green-700"
          >
            Export to Excel (.xlsx)
          </button>
        </div>
      </div>

      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}

      <div className="min-h-0 flex-1 overflow-hidden rounded-lg border border-gray-200 bg-white">
        {loading ? (
          <p className="p-6 text-sm text-gray-500">Loading…</p>
        ) : (
          <DataGrid
            columns={columns}
            rows={filtered}
            rowKeyGetter={(row: ProgramEntry) => row.id}
            className="h-full"
          />
        )}
      </div>
    </div>
  );
}
