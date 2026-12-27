import { CrudPage } from '../components/CrudPage';
import type { Employee } from '../types';
import { employeeName, money } from './common';

export function SalaryPage({ employees }: { employees: Employee[] }) {
  const nameLookup = employeeName(employees);
  return (
    <CrudPage
      title="Salary history"
      subtitle="Compensation changes: promotions, increments and adjustments."
      endpoint="/api/salary-history"
      idKey="historyId"
      employees={employees}
      columns={[
        { key: 'employeeId', label: 'Employee', render: (row) => nameLookup(row) },
        { key: 'changeType', label: 'Type' },
        { key: 'previousSalary', label: 'Previous', render: (row) => money(row.previousSalary) },
        { key: 'newSalary', label: 'New', render: (row) => money(row.newSalary) },
        { key: 'effectiveDate', label: 'Effective' },
        { key: 'reason', label: 'Reason' },
      ]}
      fields={[
        { key: 'employeeId', label: 'Employee', type: 'employee', required: true },
        { key: 'changeType', label: 'Change type', type: 'select', required: true, options: ['PROMOTION', 'INCREMENT', 'ADJUSTMENT', 'DEMOTION'].map((s) => ({ value: s, label: s })) },
        { key: 'previousSalary', label: 'Previous salary', type: 'number', required: true },
        { key: 'newSalary', label: 'New salary', type: 'number', required: true },
        { key: 'effectiveDate', label: 'Effective date', type: 'date', required: true },
        { key: 'reason', label: 'Reason', type: 'textarea' },
        { key: 'changedBy', label: 'Changed by' },
      ]}
    />
  );
}
