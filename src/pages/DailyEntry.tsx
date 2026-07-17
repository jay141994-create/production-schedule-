import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { supabase } from '../lib/supabaseClient';
import { computeStatuses } from '../lib/status';
import { useProgramEntries } from '../hooks/useProgramEntries';

const today = new Date().toISOString().slice(0, 10);

export default function DailyEntry() {
  const { entries } = useProgramEntries();

  const [entryDate, setEntryDate] = useState(today);
  const [jobNumber, setJobNumber] = useState('');
  const [programName, setProgramName] = useState('');
  const [sheetsCutToday, setSheetsCutToday] = useState('');
  const [partsBentToday, setPartsBentToday] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const jobNumbers = useMemo(
    () => Array.from(new Set(entries.map((e) => e.job_number))).sort(),
    [entries]
  );

  const programsForJob = useMemo(
    () =>
      Array.from(new Set(entries.filter((e) => e.job_number === jobNumber).map((e) => e.program_name))).sort(),
    [entries, jobNumber]
  );

  // Reset program selection if it's no longer valid for the chosen job.
  useEffect(() => {
    if (programName && !programsForJob.includes(programName)) {
      setProgramName('');
    }
  }, [programsForJob, programName]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage(null);

    if (!jobNumber || !programName) {
      setMessage({ type: 'error', text: 'Select a Job/WO # and Program Name.' });
      return;
    }

    const sheetsCut = Number(sheetsCutToday) || 0;
    const partsBent = Number(partsBentToday) || 0;

    setSubmitting(true);
    try {
      const { error: insertError } = await supabase.from('daily_entries').insert({
        entry_date: entryDate,
        job_number: jobNumber,
        program_name: programName,
        sheets_cut_today: sheetsCut,
        parts_bent_today: partsBent,
      });
      if (insertError) throw insertError;

      const { data: matchRow, error: fetchError } = await supabase
        .from('program_entries')
        .select('*')
        .eq('job_number', jobNumber)
        .eq('program_name', programName)
        .single();
      if (fetchError) throw fetchError;

      const newSheetsCutCumulative = matchRow.sheets_cut_cumulative + sheetsCut;
      const newPartsBentCumulative = matchRow.parts_bent_cumulative + partsBent;
      const statuses = computeStatuses(
        newSheetsCutCumulative,
        matchRow.sheet_qty,
        newPartsBentCumulative,
        matchRow.part_qty
      );

      const { error: updateError } = await supabase
        .from('program_entries')
        .update({
          sheets_cut_cumulative: newSheetsCutCumulative,
          parts_bent_cumulative: newPartsBentCumulative,
          ...statuses,
        })
        .eq('id', matchRow.id);
      if (updateError) throw updateError;

      setMessage({
        type: 'success',
        text: `Logged ${sheetsCut} sheet(s) cut / ${partsBent} part(s) bent for ${jobNumber} — ${programName}.`,
      });
      setSheetsCutToday('');
      setPartsBentToday('');
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Failed to save daily entry.' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-semibold text-gray-900">Daily Production Entry</h1>

      <form onSubmit={handleSubmit} className="space-y-5 rounded-lg bg-white p-6 shadow-sm">
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-gray-700">Date</span>
          <input
            type="date"
            value={entryDate}
            onChange={(e) => setEntryDate(e.target.value)}
            className="input"
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-sm font-medium text-gray-700">Job, Floor or Work Order Number</span>
          <select value={jobNumber} onChange={(e) => setJobNumber(e.target.value)} className="input">
            <option value="">Select a job…</option>
            {jobNumbers.map((jn) => (
              <option key={jn} value={jn}>
                {jn}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-1 block text-sm font-medium text-gray-700">Program Name</span>
          <select
            value={programName}
            onChange={(e) => setProgramName(e.target.value)}
            disabled={!jobNumber}
            className="input disabled:bg-gray-100"
          >
            <option value="">{jobNumber ? 'Select a program…' : 'Select a job first'}</option>
            {programsForJob.map((pn) => (
              <option key={pn} value={pn}>
                {pn}
              </option>
            ))}
          </select>
        </label>

        <div className="grid grid-cols-2 gap-4">
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-gray-700">Sheets Cut Today</span>
            <input
              type="number"
              min={0}
              value={sheetsCutToday}
              onChange={(e) => setSheetsCutToday(e.target.value)}
              className="input"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-gray-700">Parts Bent Today</span>
            <input
              type="number"
              min={0}
              value={partsBentToday}
              onChange={(e) => setPartsBentToday(e.target.value)}
              className="input"
            />
          </label>
        </div>

        {message && (
          <p className={message.type === 'error' ? 'text-sm text-red-600' : 'text-sm text-green-600'}>
            {message.text}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {submitting ? 'Saving…' : 'Log Daily Entry'}
        </button>
      </form>
    </div>
  );
}
