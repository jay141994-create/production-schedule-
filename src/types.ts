export type StatusValue = 'Not Started' | 'In Progress' | 'Completed';

export interface ProgramEntry {
  id: string;
  job_number: string;
  target_finish_date: string; // ISO date (yyyy-mm-dd)
  material: string;
  finish_part_name: string;
  program_name: string;
  part_qty: number;
  sheet_qty: number;
  comment: string | null;
  sheets_cut_cumulative: number;
  parts_bent_cumulative: number;
  cut_status: StatusValue;
  bent_status: StatusValue;
  completed_status: StatusValue;
  week_label: string;
  created_at: string;
}

export type NewProgramEntry = Pick<
  ProgramEntry,
  | 'job_number'
  | 'target_finish_date'
  | 'material'
  | 'finish_part_name'
  | 'program_name'
  | 'part_qty'
  | 'sheet_qty'
  | 'comment'
  | 'week_label'
>;

export interface DailyEntry {
  id: string;
  entry_date: string;
  job_number: string;
  program_name: string;
  sheets_cut_today: number;
  parts_bent_today: number;
  created_at: string;
}

export type NewDailyEntry = Pick<
  DailyEntry,
  'entry_date' | 'job_number' | 'program_name' | 'sheets_cut_today' | 'parts_bent_today'
>;
