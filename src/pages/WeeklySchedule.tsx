import { useEffect, useMemo, useState } from 'react';
import { DataGrid } from 'react-data-grid';
import 'react-data-grid/lib/styles.css';
import { useProgramEntries } from '../hooks/useProgramEntries';
import { buildColumns, BASE_COLUMN_KEYS, HIDDEN_COLUMN_KEYS, STATUS_COLUMN_KEYS, COLUMN_LABELS } from '../lib/scheduleColumns';
import { exportToExcel } from '../lib/exportExcel';
import { generateWeekTabs } from '../lib/weekLabel';
import StatusBadge from '../components/StatusBadge';
import type { ProgramEntry } from '../types';

export default function WeeklySchedule() {
  const { entries, loading, error } = useProgramEntries();
  const [showProgress, setShowProgress] = useState(false);
  const [selectedWeek, setSelectedWeek] = useState<string | null>(null);

  const weekTabs = useMemo(
    () => generateWeekTabs(entries.map((e) => e.target_finish_date)),
    [entries]
  );

  // Default to "next week" on first load once tabs are known.
  useEffect(() => {
    if (selectedWeek !== null || weekTabs.length === 0) return;
    const today = new Date();
    const nextWeekDate = new Date(today);
    nextWeekDate.setDate(today.getDate() + 7);
    const nextWeekMonday = weekTabs.find((tab) => {
      const diffDays = Math.abs((tab.monday.getTime() - nextWeekDate.getTime()) / 86400000);
      return diffDays < 7;
    });
    setSelectedWeek((nextWeekMonday ?? weekTabs[weekTabs.length - 1]).label);
  }, [weekTabs, selectedWeek]);

  const filtered = useMemo(
    () => entries.filter((row) => row.week_label === selectedWeek),
    [entries, selectedWeek]
  );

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
      `${selectedWeek ?? 'Weekly Schedule'}.xlsx`,
      (selectedWeek ?? 'Week').slice(0, 31)
    );
  }

  return (
    <div className="flex h-full flex-col px-4 py-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-gray-900">Weekly Schedule</h1>
        <div className="flex items-center gap-3">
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

      <div className="mb-4 flex flex-wrap gap-2">
        {weekTabs.map((tab) => (
          <button
            key={tab.label}
            onClick={() => setSelectedWeek(tab.label)}
            className={`rounded-full px-3 py-1.5 text-sm font-medium ${
              tab.label === selectedWeek
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}

      <div className="min-h-0 flex-1 overflow-hidden rounded-lg border border-gray-200 bg-white">
        {loading ? (
          <p className="p-6 text-sm text-gray-500">Loading…</p>
        ) : filtered.length === 0 ? (
          <p className="p-6 text-sm text-gray-500">No jobs scheduled for {selectedWeek ?? 'this week'} yet.</p>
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
