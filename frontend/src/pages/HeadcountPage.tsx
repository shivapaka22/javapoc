import { CrudPage } from '../components/CrudPage';
import { departmentApi } from '../api';
import { useEffect, useState } from 'react';
import type { Department } from '../types';

export function HeadcountPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  useEffect(() => {
    departmentApi.list().then(setDepartments).catch(() => setDepartments([]));
  }, []);
  return (
    <CrudPage
      title="Headcount plans"
      subtitle="Budgeted headcount per department per fiscal year."
      endpoint="/api/headcount-plans"
      idKey="planId"
      columns={[
        { key: 'departmentId', label: 'Department' },
        { key: 'fiscalYear', label: 'Fiscal year' },
        { key: 'budgetedHeadcount', label: 'Budgeted HC' },
        { key: 'notes', label: 'Notes' },
      ]}
      fields={[
        { key: 'departmentId', label: 'Department', type: 'select', required: true, options: departments.map((d) => ({ value: d.departmentId, label: `${d.departmentId} · ${d.name}` })) },
        { key: 'fiscalYear', label: 'Fiscal year', type: 'number', required: true },
        { key: 'budgetedHeadcount', label: 'Budgeted headcount', type: 'number', required: true },
        { key: 'notes', label: 'Notes', type: 'textarea' },
      ]}
    />
  );
}
