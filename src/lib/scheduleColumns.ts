import type { ReactNode } from 'react';
import type { Column } from 'react-data-grid';
import type { ProgramEntry } from '../types';

export const BASE_COLUMN_KEYS: (keyof ProgramEntry)[] = [
  'job_number',
  'target_finish_date',
  'material',
  'finish_part_name',
  'program_name',
  'part_qty',
  'sheet_qty',
  'comment',
  'week_label',
];

export const STATUS_COLUMN_KEYS: (keyof ProgramEntry)[] = ['cut_status', 'bent_status', 'completed_status'];

export const HIDDEN_COLUMN_KEYS: (keyof ProgramEntry)[] = ['sheets_cut_cumulative', 'parts_bent_cumulative'];

export const COLUMN_LABELS: Record<string, string> = {
  job_number: 'Job / WO #',
  target_finish_date: 'Target Finish Date',
  material: 'Material',
  finish_part_name: 'Finish Part Name',
  program_name: 'Program Name',
  part_qty: 'Part Qty',
  sheet_qty: 'Sheet Qty',
  comment: 'Comment',
  week_label: 'Week',
  sheets_cut_cumulative: 'Sheets Cut (cum.)',
  parts_bent_cumulative: 'Parts Bent (cum.)',
  cut_status: 'Cut Status',
  bent_status: 'Bent Status',
  completed_status: 'Completed',
};

export function buildColumns(
  showProgress: boolean,
  renderStatus: (row: ProgramEntry, key: keyof ProgramEntry) => ReactNode
): Column<ProgramEntry>[] {
  const keys: (keyof ProgramEntry)[] = [
    ...BASE_COLUMN_KEYS,
    ...(showProgress ? HIDDEN_COLUMN_KEYS : []),
    ...STATUS_COLUMN_KEYS,
  ];

  return keys.map((key) => {
    const isStatus = (STATUS_COLUMN_KEYS as string[]).includes(key);
    return {
      key,
      name: COLUMN_LABELS[key] ?? key,
      resizable: true,
      sortable: true,
      width: key === 'comment' ? 220 : undefined,
      renderCell: isStatus ? ({ row }) => renderStatus(row, key) : undefined,
    } satisfies Column<ProgramEntry>;
  });
}
