import { useEffect, useState } from 'react';
import { crudApi, type Row } from '../api';
import { CrudPage, type ColumnConfig, type FieldConfig } from '../components/CrudPage';
import type { Employee } from '../types';
import { employeeName, statusBadge } from './common';

const leaveApi = crudApi('/api/leave-requests');
const typesApi = crudApi('/api/leave-types');

export function LeavePage({ employees }: { employees: Employee[] }) {
  const [leaveTypes, setLeaveTypes] = useState<{ value: string; label: string }[]>([]);
  const [balanceEmployee, setBalanceEmployee] = useState('');
  const [balances, setBalances] = useState<Row[]>([]);

  const nameLookup = employeeName(employees);
  const columns: ColumnConfig[] = [
    { key: 'employeeId', label: 'Employee', render: (row) => nameLookup(row) },
    { key: 'leaveType', label: 'Type' },
    { key: 'startDate', label: 'From' },
    { key: 'endDate', label: 'To' },
    { key: 'reason', label: 'Reason' },
    { key: 'status', label: 'Status', render: (row) => statusBadge(row.status) },
  ];

  useEffect(() => {
    typesApi.list().then((rows) => setLeaveTypes(rows.map((row) => ({
      value: String(row.name || row.leaveTypeId),
      label: String(row.name || row.leaveTypeId),
    })))).catch(() => setLeaveTypes([]));
  }, []);

  const fields: FieldConfig[] = [
    { key: 'employeeId', label: 'Employee', type: 'employee', required: true },
    { key: 'leaveType', label: 'Leave type', type: 'select', options: leaveTypes, required: true },
    { key: 'startDate', label: 'Start date', type: 'date', required: true },
    { key: 'endDate', label: 'End date', type: 'date', required: true },
    { key: 'reason', label: 'Reason', type: 'textarea' },
  ];

  async function decide(requestId: string, action: 'approve' | 'reject', reload: () => void) {
    try {
      await leaveApi.post(`${requestId}/${action}?approverId=HR`);
      reload();
    } catch (cause) {
      window.alert(cause instanceof Error ? cause.message : 'Action failed');
    }
  }

  async function loadBalances() {
    if (!balanceEmployee) return;
    try {
      const year = new Date().getFullYear();
      const response = await fetch(`/api/leave-balances?employeeId=${encodeURIComponent(balanceEmployee)}&year=${year}`);
      if (!response.ok) throw new Error('Could not load balances.');
      setBalances(await response.json() as Row[]);
    } catch {
      setBalances([]);
    }
  }

  return (
    <>
      <CrudPage
        title="Leave requests"
        subtitle="Submit, approve and track employee leave."
        endpoint="/api/leave-requests"
        idKey="requestId"
        columns={columns}
        fields={fields}
        employees={employees}
        rowActions={(row, reload) => row.status === 'PENDING' ? <>
          <button className="row-action approve" onClick={() => void decide(String(row.requestId), 'approve', reload)}>Approve</button>
          <button className="row-action danger" onClick={() => void decide(String(row.requestId), 'reject', reload)}>Reject</button>
        </> : null}
      />
      <section className="panel balances-panel">
        <div className="panel-header"><div><h2>Leave balances</h2><p>Entitlement vs. used days for {new Date().getFullYear()}</p></div></div>
        <div className="balances-controls">
          <select value={balanceEmployee} onChange={(event) => setBalanceEmployee(event.target.value)}>
            <option value="">Select an employee…</option>
            {employees.map((employee) => <option key={employee.employeeId} value={employee.employeeId}>{employee.employeeId} · {employee.firstName} {employee.lastName}</option>)}
          </select>
          <button className="secondary-button" disabled={!balanceEmployee} onClick={() => void loadBalances()}>Load balances</button>
        </div>
        {balances.length > 0 && <table className="data-table">
          <thead><tr><th>Leave type</th><th>Entitled</th><th>Used</th><th>Pending</th><th>Remaining</th></tr></thead>
          <tbody>{balances.map((row) => <tr key={String(row.leaveType)}>
            <td>{String(row.leaveType)}</td><td>{String(row.entitled)}</td><td>{String(row.used)}</td>
            <td>{String(row.pending)}</td><td><strong>{String(row.remaining)}</strong></td>
          </tr>)}</tbody>
        </table>}
      </section>
    </>
  );
}
