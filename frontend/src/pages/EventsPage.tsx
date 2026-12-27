import { CrudPage } from '../components/CrudPage';
import type { Employee } from '../types';
import { employeeName, statusBadge } from './common';

export function EventsPage({ employees }: { employees: Employee[] }) {
  const nameLookup = employeeName(employees);
  return (
    <CrudPage
      title="Employee events"
      subtitle="Transfers, promotions, demotions, terminations and rehires."
      endpoint="/api/employee-events"
      idKey="eventId"
      employees={employees}
      columns={[
        { key: 'employeeId', label: 'Employee', render: (row) => nameLookup(row) },
        { key: 'type', label: 'Type', render: (row) => statusBadge(row.type) },
        { key: 'effectiveDate', label: 'Effective date' },
        { key: 'fromValue', label: 'From' },
        { key: 'toValue', label: 'To' },
        { key: 'notes', label: 'Notes' },
      ]}
      fields={[
        { key: 'employeeId', label: 'Employee', type: 'employee', required: true },
        { key: 'type', label: 'Event type', type: 'select', required: true, options: ['TRANSFER', 'PROMOTION', 'DEMOTION', 'TERMINATION', 'REHIRE'].map((s) => ({ value: s, label: s })) },
        { key: 'effectiveDate', label: 'Effective date', type: 'date', required: true },
        { key: 'fromValue', label: 'From (title/dept/salary)' },
        { key: 'toValue', label: 'To (title/dept/salary)' },
        { key: 'notes', label: 'Notes', type: 'textarea' },
      ]}
    />
  );
}
