import { CrudPage, type ColumnConfig } from '../components/CrudPage';
import type { Employee } from '../types';
import { employeeName, money, statusBadge } from './common';

export function ExpensesPage({ employees }: { employees: Employee[] }) {
  const nameLookup = employeeName(employees);
  const columns: ColumnConfig[] = [
    { key: 'employeeId', label: 'Employee', render: (row) => nameLookup(row) },
    { key: 'title', label: 'Title' },
    { key: 'category', label: 'Category' },
    { key: 'amount', label: 'Amount', render: (row) => money(row.amount) },
    { key: 'expenseDate', label: 'Date' },
    { key: 'status', label: 'Status', render: (row) => statusBadge(row.status) },
  ];
  return (
    <CrudPage
      title="Expense claims"
      subtitle="Submit and approve employee expense reimbursements."
      endpoint="/api/expense-claims"
      idKey="claimId"
      employees={employees}
      columns={columns}
      fields={[
        { key: 'employeeId', label: 'Employee', type: 'employee', required: true },
        { key: 'title', label: 'Title', required: true },
        { key: 'category', label: 'Category', type: 'select', options: ['Travel', 'Meals', 'Software', 'Hardware', 'Office Supplies', 'Training', 'Other'].map((s) => ({ value: s, label: s })) },
        { key: 'amount', label: 'Amount', type: 'number', required: true },
        { key: 'expenseDate', label: 'Expense date', type: 'date', required: true },
        { key: 'receiptUrl', label: 'Receipt URL' },
      ]}
      rowActions={(row, reload) => {
        const actions = [];
        if (row.status === 'PENDING') {
          actions.push(<button key="a" className="row-action approve" onClick={() => void act(row, 'approve', reload)}>Approve</button>);
          actions.push(<button key="r" className="row-action danger" onClick={() => void act(row, 'reject', reload)}>Reject</button>);
        }
        if (row.status === 'APPROVED') {
          actions.push(<button key="p" className="row-action approve" onClick={() => void act(row, 'reimburse', reload)}>Reimburse</button>);
        }
        return <>{actions}</>;
      }}
    />
  );
}

async function act(row: Record<string, unknown>, action: string, reload: () => void) {
  try {
    const response = await fetch(`/api/expense-claims/${row.claimId}/${action}`, { method: 'POST' });
    if (!response.ok) {
      const body = await response.json().catch(() => null) as { message?: string } | null;
      throw new Error(body?.message || 'Action failed');
    }
    reload();
  } catch (cause) {
    window.alert(cause instanceof Error ? cause.message : 'Action failed');
  }
}
