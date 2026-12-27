import { CrudPage } from '../components/CrudPage';
import type { Employee } from '../types';
import { employeeName, money } from './common';

export function LoansPage({ employees }: { employees: Employee[] }) {
  const nameLookup = employeeName(employees);
  return (
    <CrudPage
      title="Employee loans"
      subtitle="Staff advances and loans with repayment tracking."
      endpoint="/api/employee-loans"
      idKey="loanId"
      employees={employees}
      columns={[
        { key: 'employeeId', label: 'Employee', render: (row) => nameLookup(row) },
        { key: 'title', label: 'Title' },
        { key: 'principal', label: 'Principal', render: (row) => money(row.principal) },
        { key: 'interestRate', label: 'Rate %' },
        { key: 'tenureMonths', label: 'Tenure (mo)' },
        { key: 'repaidAmount', label: 'Repaid', render: (row) => money(row.repaidAmount) },
        { key: 'status', label: 'Status' },
      ]}
      fields={[
        { key: 'employeeId', label: 'Employee', type: 'employee', required: true },
        { key: 'title', label: 'Title', required: true },
        { key: 'principal', label: 'Principal', type: 'number', required: true },
        { key: 'interestRate', label: 'Interest rate %', type: 'number' },
        { key: 'tenureMonths', label: 'Tenure (months)', type: 'number', required: true },
        { key: 'startDate', label: 'Start date', type: 'date', required: true },
      ]}
      rowActions={(row, reload) => row.status === 'ACTIVE' ?
        <button className="row-action approve" onClick={() => {
          const amount = window.prompt('Repayment amount:');
          if (!amount) return;
          void fetch(`/api/employee-loans/${row.loanId}/repay`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ amount: Number(amount) }),
          }).then((r) => { if (!r.ok) throw new Error('Repayment failed'); reload(); })
            .catch((cause) => window.alert(cause instanceof Error ? cause.message : 'Repayment failed'));
        }}>Record payment</button> : null}
    />
  );
}
