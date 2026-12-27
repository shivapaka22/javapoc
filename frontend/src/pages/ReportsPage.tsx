import { useEffect, useState } from 'react';
import { money } from './common';

interface Summary {
  totalEmployees: number;
  activeEmployees: number;
  inactiveEmployees: number;
  headcountByDepartment: Record<string, number>;
  budgetedHeadcount: Record<string, number>;
  averageSalary: number;
  estimatedMonthlyPayroll: number;
  pendingLeaveRequests: number;
  pendingExpenseClaims: number;
  outstandingLoanPrincipal: number;
  goalsInProgress: number;
}

export function ReportsPage() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/analytics/summary')
      .then((response) => {
        if (!response.ok) throw new Error('Could not load analytics.');
        return response.json() as Promise<Summary>;
      })
      .then(setSummary)
      .catch((cause) => setError(cause instanceof Error ? cause.message : 'Could not load analytics.'));
  }, []);

  const cards: [string, string][] = summary ? [
    ['Total employees', String(summary.totalEmployees)],
    ['Active', String(summary.activeEmployees)],
    ['Avg. salary', money(summary.averageSalary)],
    ['Est. monthly payroll', money(summary.estimatedMonthlyPayroll)],
    ['Pending leave requests', String(summary.pendingLeaveRequests)],
    ['Pending expense claims', String(summary.pendingExpenseClaims)],
    ['Outstanding loans', money(summary.outstandingLoanPrincipal)],
    ['Goals in progress', String(summary.goalsInProgress)],
  ] : [];

  return (
    <div>
      <div className="page-heading"><div><div className="eyebrow">ANALYTICS</div><h1>Reports</h1><p>Workforce and compensation overview.</p></div>
        <a className="secondary-button" href="/api/employees/export.csv" download>Export employees CSV</a></div>
      {error && <div className="alert alert-error"><span>!</span><div><strong>Request failed</strong><p>{error}</p></div></div>}
      {!summary && !error && <div className="empty-state"><div className="loader" />Loading analytics…</div>}
      {summary && <>
        <div className="summary-grid reports-grid">{cards.map(([label, value]) =>
          <div className="summary-card" key={label}><div><span>{label}</span><strong>{value}</strong></div></div>)}</div>
        <section className="panel">
          <div className="panel-header"><div><h2>Headcount by department</h2><p>Actual vs. budgeted</p></div></div>
          <table className="data-table">
            <thead><tr><th>Department</th><th>Actual headcount</th><th>Budgeted</th><th>Variance</th></tr></thead>
            <tbody>{Object.keys({ ...summary.headcountByDepartment, ...summary.budgetedHeadcount }).sort().map((dept) => {
              const actual = summary.headcountByDepartment[dept] || 0;
              const budget = summary.budgetedHeadcount[dept] || 0;
              return <tr key={dept}><td><strong>{dept}</strong></td><td>{actual}</td><td>{budget || '—'}</td>
                <td>{budget ? (actual - budget >= 0 ? '+' : '') + (actual - budget) : '—'}</td></tr>;
            })}</tbody>
          </table>
        </section>
      </>}
    </div>
  );
}
