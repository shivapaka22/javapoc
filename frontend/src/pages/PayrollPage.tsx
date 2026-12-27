import { useCallback, useEffect, useState } from 'react';
import { crudApi, type Row } from '../api';
import { employeeName, money, statusBadge } from './common';
import type { Employee } from '../types';

const runsApi = crudApi('/api/payroll/runs');
const slipsApi = crudApi('/api/payroll/payslips');

export function PayrollPage({ employees }: { employees: Employee[] }) {
  const [runs, setRuns] = useState<Row[]>([]);
  const [payslips, setPayslips] = useState<Row[]>([]);
  const [selectedRun, setSelectedRun] = useState('');
  const [period, setPeriod] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const nameLookup = employeeName(employees);

  const loadRuns = useCallback(async () => {
    try { setRuns(await runsApi.list()); } catch { setRuns([]); }
  }, []);

  const loadPayslips = useCallback(async (runId: string) => {
    try {
      const all = await slipsApi.list();
      setPayslips(runId ? all.filter((row) => row.payRunId === runId) : all);
    } catch { setPayslips([]); }
  }, []);

  useEffect(() => { void loadRuns(); }, [loadRuns]);
  useEffect(() => { void loadPayslips(selectedRun); }, [selectedRun, loadPayslips]);

  async function createRun() {
    if (!period) return;
    setError('');
    try {
      const run = await runsApi.post(`?period=${encodeURIComponent(period)}`);
      setNotice(`Pay run created for ${run.period}.`);
      setPeriod('');
      await loadRuns();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not create pay run.');
    }
  }

  async function processRun(runId: string) {
    try {
      await runsApi.post(`/${encodeURIComponent(runId)}/process?processedBy=HR`);
      setNotice('Pay run processed.');
      await loadRuns();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not process run.');
    }
  }

  async function markPaid(payslipId: string) {
    try {
      await slipsApi.post(`/${encodeURIComponent(payslipId)}/pay`);
      setNotice('Payslip marked as paid.');
      await loadPayslips(selectedRun);
      await loadRuns();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not mark paid.');
    }
  }

  return (
    <div>
      <div className="page-heading"><div><div className="eyebrow">COMPENSATION</div><h1>Payroll</h1><p>Monthly pay runs and payslips.</p></div></div>
      {error && <div className="alert alert-error"><span>!</span><div><strong>Request failed</strong><p>{error}</p></div><button onClick={() => setError('')}>×</button></div>}
      {notice && <div className="alert alert-success"><span>✓</span>{notice}<button onClick={() => setNotice('')}>×</button></div>}

      <section className="panel">
        <div className="panel-header"><div><h2>Pay runs</h2><p>{runs.length} runs</p></div>
          <div className="inline-form">
            <input type="month" value={period} onChange={(event) => setPeriod(event.target.value)} />
            <button className="primary-button" disabled={!period} onClick={() => void createRun()}>＋ New pay run</button>
          </div>
        </div>
        <table className="data-table">
          <thead><tr><th>Period</th><th>Status</th><th>Processed</th><th>By</th><th className="col-actions">Actions</th></tr></thead>
          <tbody>{runs.map((run) => <tr key={String(run.runId)} className={selectedRun === run.runId ? 'row-selected' : ''} onClick={() => setSelectedRun(String(run.runId))}>
            <td><strong>{String(run.period)}</strong></td>
            <td>{statusBadge(run.status)}</td>
            <td>{run.processedAt ? String(run.processedAt).slice(0, 10) : '—'}</td>
            <td>{String(run.processedBy || '—')}</td>
            <td className="col-actions">{run.status === 'DRAFT' &&
              <button className="row-action approve" onClick={(event) => { event.stopPropagation(); void processRun(String(run.runId)); }}>Process</button>}</td>
          </tr>)}</tbody>
        </table>
        {runs.length === 0 && <div className="empty-state"><div className="empty-icon">▦</div><strong>No pay runs yet</strong><span>Create a pay run for a month to generate payslips.</span></div>}
      </section>

      <section className="panel">
        <div className="panel-header"><div><h2>Payslips</h2><p>{payslips.length} slips{selectedRun ? ' for selected run' : ''}</p></div>
          {selectedRun && <button className="text-button" onClick={() => setSelectedRun('')}>Show all ↻</button>}</div>
        {payslips.length === 0 ? <div className="empty-state"><strong>No payslips</strong><span>Select a pay run or create one.</span></div> :
          <table className="data-table">
            <thead><tr><th>Employee</th><th>Period</th><th>Earnings</th><th>Deductions</th><th>Net pay</th><th>Status</th><th className="col-actions">Actions</th></tr></thead>
            <tbody>{payslips.map((slip) => {
              const earnings = (slip.earnings as { label: string; amount: number }[] | undefined) || [];
              const deductions = (slip.deductions as { label: string; amount: number }[] | undefined) || [];
              return <tr key={String(slip.payslipId)}>
                <td>{nameLookup(slip as Row)}</td>
                <td>{String(slip.period)}</td>
                <td>{earnings.map((e) => `${e.label}: ${money(e.amount)}`).join('; ') || '—'}</td>
                <td>{deductions.map((d) => `${d.label}: ${money(d.amount)}`).join('; ') || '—'}</td>
                <td><strong>{money(slip.netPay)}</strong></td>
                <td>{statusBadge(slip.status)}</td>
                <td className="col-actions">{slip.status === 'GENERATED' &&
                  <button className="row-action approve" onClick={() => void markPaid(String(slip.payslipId))}>Mark paid</button>}</td>
              </tr>;
            })}</tbody>
          </table>}
      </section>
    </div>
  );
}
