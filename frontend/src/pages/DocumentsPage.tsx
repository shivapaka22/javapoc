import { CrudPage } from '../components/CrudPage';
import type { Employee } from '../types';
import { employeeName } from './common';

export function DocumentsPage({ employees }: { employees: Employee[] }) {
  const nameLookup = employeeName(employees);
  return (
    <CrudPage
      title="Employee documents"
      subtitle="Contracts, IDs and policy documents (metadata)."
      endpoint="/api/employee-documents"
      idKey="documentId"
      employees={employees}
      columns={[
        { key: 'employeeId', label: 'Employee', render: (row) => nameLookup(row) },
        { key: 'title', label: 'Title' },
        { key: 'category', label: 'Category' },
        { key: 'fileName', label: 'File' },
        { key: 'expiryDate', label: 'Expiry' },
        { key: 'uploadedAt', label: 'Uploaded', render: (row) => row.uploadedAt ? String(row.uploadedAt).slice(0, 10) : '—' },
      ]}
      fields={[
        { key: 'employeeId', label: 'Employee', type: 'employee', required: true },
        { key: 'title', label: 'Title', required: true },
        { key: 'category', label: 'Category', type: 'select', options: ['Contract', 'ID Document', 'Certificate', 'Policy', 'Other'].map((s) => ({ value: s, label: s })) },
        { key: 'fileName', label: 'File name' },
        { key: 'fileUrl', label: 'File URL' },
        { key: 'expiryDate', label: 'Expiry date', type: 'date' },
      ]}
    />
  );
}
