import { useState, type FormEvent, type ReactNode } from 'react';
import { supabase } from '../lib/supabaseClient';
import { getWeekLabel } from '../lib/weekLabel';
import type { NewProgramEntry } from '../types';

const COMMON_MATERIALS = ['Aluminum', 'Stainless Steel', 'Mild Steel', 'Galvanized Steel', 'Other'];

const EMPTY_FORM = {
  job_number: '',
  target_finish_date: '',
  material: '',
  finish_part_name: '',
  program_name: '',
  part_qty: '',
  sheet_qty: '',
  comment: '',
};

export default function EntryForm() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  function update<K extends keyof typeof EMPTY_FORM>(key: K, value: (typeof EMPTY_FORM)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage(null);

    if (!form.job_number.trim() || !form.target_finish_date || !form.program_name.trim()) {
      setMessage({ type: 'error', text: 'Job number, target finish date, and program name are required.' });
      return;
    }

    setSubmitting(true);
    try {
      const payload: NewProgramEntry = {
        job_number: form.job_number.trim(),
        target_finish_date: form.target_finish_date,
        material: form.material.trim(),
        finish_part_name: form.finish_part_name.trim(),
        program_name: form.program_name.trim(),
        part_qty: Number(form.part_qty) || 0,
        sheet_qty: Number(form.sheet_qty) || 0,
        comment: form.comment.trim() || null,
        week_label: getWeekLabel(form.target_finish_date),
      };

      const { error } = await supabase.from('program_entries').insert(payload);
      if (error) throw error;

      setMessage({ type: 'success', text: `Added ${payload.program_name} to ${payload.week_label}.` });
      setForm(EMPTY_FORM);
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Failed to save entry.' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-semibold text-gray-900">New Job / Program Entry</h1>

      <form onSubmit={handleSubmit} className="space-y-5 rounded-lg bg-white p-6 shadow-sm">
        <Field label="Job, Floor or Work Order Number" required>
          <input
            type="text"
            required
            value={form.job_number}
            onChange={(e) => update('job_number', e.target.value)}
            className="input"
          />
        </Field>

        <Field label="Target Finish Date" required>
          <input
            type="date"
            required
            value={form.target_finish_date}
            onChange={(e) => update('target_finish_date', e.target.value)}
            className="input"
          />
        </Field>

        <Field label="Material">
          <input
            type="text"
            list="material-options"
            value={form.material}
            onChange={(e) => update('material', e.target.value)}
            className="input"
            placeholder="Select or type a material"
          />
          <datalist id="material-options">
            {COMMON_MATERIALS.map((m) => (
              <option key={m} value={m} />
            ))}
          </datalist>
        </Field>

        <Field label="Finish Part Name">
          <input
            type="text"
            value={form.finish_part_name}
            onChange={(e) => update('finish_part_name', e.target.value)}
            className="input"
          />
        </Field>

        <Field label="Program Name" required>
          <input
            type="text"
            required
            value={form.program_name}
            onChange={(e) => update('program_name', e.target.value)}
            className="input"
          />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Part Qty">
            <input
              type="number"
              min={0}
              value={form.part_qty}
              onChange={(e) => update('part_qty', e.target.value)}
              className="input"
            />
          </Field>
          <Field label="Sheet Qty">
            <input
              type="number"
              min={0}
              value={form.sheet_qty}
              onChange={(e) => update('sheet_qty', e.target.value)}
              className="input"
            />
          </Field>
        </div>

        <Field label="Comment">
          <textarea
            value={form.comment}
            onChange={(e) => update('comment', e.target.value)}
            className="input"
            rows={3}
          />
        </Field>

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
          {submitting ? 'Saving…' : 'Add to Production Schedule'}
        </button>
      </form>
    </div>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-gray-700">
        {label}
        {required && <span className="text-red-500"> *</span>}
      </span>
      {children}
    </label>
  );
}
