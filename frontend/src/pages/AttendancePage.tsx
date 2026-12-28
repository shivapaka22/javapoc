import { CrudPage } from '../components/CrudPage';
import type { Employee } from '../types';
import { statusBadge } from './common';

export function AttendancePage({ employees }: { employees: Employee[] }) {
  return (
    <CrudPage
      title="Attendance"
      subtitle="Daily check-in/check-out records per employee."
      endpoint="/api/attendance-records"
      idKey="recordId"
      employees={employees}
      sortKey="date"
      sortDirection="desc"
      searchable
      searchPlaceholder="Search name, ID, date, status, notes…"
      searchKeys={['employeeId', 'date', 'checkIn', 'checkOut', 'status', 'notes']}
      filters={[
        { key: 'employeeId', label: 'Employee', options: employees.map((employee) => ({ value: employee.employeeId, label: `${employee.employeeId} · ${employee.firstName} ${employee.lastName}` })) },
        { key: 'status', label: 'Status', options: ['PRESENT', 'ABSENT', 'HALF_DAY', 'REMOTE', 'HOLIDAY', 'LEAVE'].map((s) => ({ value: s, label: s.replace('_', ' ') })) },
        { key: 'date', label: 'Date', type: 'date' },
      ]}
      columns={[
        { key: 'employeeId', label: 'Employee', render: (row) => {
          const employee = employees.find((e) => e.employeeId === row.employeeId);
          return employee ? `${employee.firstName} ${employee.lastName} (${row.employeeId})` : String(row.employeeId ?? '—');
        } },
        { key: 'date', label: 'Date' },
        { key: 'checkIn', label: 'Check in' },
        { key: 'checkOut', label: 'Check out' },
        { key: 'status', label: 'Status', render: (row) => statusBadge(row.status) },
        { key: 'notes', label: 'Notes' },
      ]}
      fields={[
        { key: 'employeeId', label: 'Employee', type: 'employee', required: true },
        { key: 'date', label: 'Date', type: 'date', required: true },
        { key: 'checkIn', label: 'Check in', type: 'time' },
        { key: 'checkOut', label: 'Check out', type: 'time' },
        { key: 'status', label: 'Status', type: 'select', required: true, options: ['PRESENT', 'ABSENT', 'HALF_DAY', 'REMOTE', 'HOLIDAY', 'LEAVE'].map((s) => ({ value: s, label: s.replace('_', ' ') })) },
        { key: 'notes', label: 'Notes', type: 'textarea' },
      ]}
    />
  );
}
