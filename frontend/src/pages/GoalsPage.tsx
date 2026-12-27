import { CrudPage } from '../components/CrudPage';
import type { Employee } from '../types';
import { employeeName, statusBadge } from './common';

export function GoalsPage({ employees }: { employees: Employee[] }) {
  const nameLookup = employeeName(employees);
  return (
    <CrudPage
      title="Goals & OKRs"
      subtitle="Individual goals with progress tracking."
      endpoint="/api/goals"
      idKey="goalId"
      employees={employees}
      columns={[
        { key: 'employeeId', label: 'Employee', render: (row) => nameLookup(row) },
        { key: 'title', label: 'Goal' },
        { key: 'targetDate', label: 'Target date' },
        { key: 'progress', label: 'Progress', render: (row) => `${row.progress ?? 0}%` },
        { key: 'status', label: 'Status', render: (row) => statusBadge(row.status) },
      ]}
      fields={[
        { key: 'employeeId', label: 'Employee', type: 'employee', required: true },
        { key: 'title', label: 'Goal', required: true },
        { key: 'description', label: 'Description', type: 'textarea' },
        { key: 'targetDate', label: 'Target date', type: 'date' },
        { key: 'progress', label: 'Progress %', type: 'number' },
        { key: 'status', label: 'Status', type: 'select', options: ['NOT_STARTED', 'IN_PROGRESS', 'AT_RISK', 'COMPLETED', 'CANCELLED'].map((s) => ({ value: s, label: s.replace('_', ' ') })) },
      ]}
    />
  );
}
