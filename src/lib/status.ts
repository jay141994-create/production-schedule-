import type { StatusValue } from '../types';

function progressStatus(cumulative: number, target: number): StatusValue {
  if (cumulative <= 0) return 'Not Started';
  if (target > 0 && cumulative >= target) return 'Completed';
  return 'In Progress';
}

export interface ComputedStatuses {
  cut_status: StatusValue;
  bent_status: StatusValue;
  completed_status: StatusValue;
}

export function computeStatuses(
  sheetsCutCumulative: number,
  sheetQty: number,
  partsBentCumulative: number,
  partQty: number
): ComputedStatuses {
  const cut_status = progressStatus(sheetsCutCumulative, sheetQty);
  const bent_status = progressStatus(partsBentCumulative, partQty);

  let completed_status: StatusValue;
  if (cut_status === 'Completed' && bent_status === 'Completed') {
    completed_status = 'Completed';
  } else if (cut_status === 'Not Started' && bent_status === 'Not Started') {
    completed_status = 'Not Started';
  } else {
    completed_status = 'In Progress';
  }

  return { cut_status, bent_status, completed_status };
}
