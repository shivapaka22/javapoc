import { CrudPage } from '../components/CrudPage';
import type { Employee } from '../types';
import { employeeName, statusBadge } from './common';

export function PerformancePage({ employees }: { employees: Employee[] }) {
  const nameLookup = employeeName(employees);
  return (
    <div>
      <CrudPage
        title="Review cycles"
        subtitle="Performance review periods (e.g. H1 2026)."
        endpoint="/api/review-cycles"
        idKey="cycleId"
        columns={[
          { key: 'name', label: 'Cycle' },
          { key: 'periodStart', label: 'Start' },
          { key: 'periodEnd', label: 'End' },
          { key: 'status', label: 'Status', render: (row) => statusBadge(row.status) },
        ]}
        fields={[
          { key: 'name', label: 'Cycle name', required: true, placeholder: 'e.g. H1 2026' },
          { key: 'periodStart', label: 'Period start', type: 'date', required: true },
          { key: 'periodEnd', label: 'Period end', type: 'date', required: true },
          { key: 'status', label: 'Status', type: 'select', options: ['DRAFT', 'ACTIVE', 'CLOSED'].map((s) => ({ value: s, label: s })) },
        ]}
      />
      <CrudPage
        title="Performance reviews"
        subtitle="Individual reviews within a cycle."
        endpoint="/api/reviews"
        idKey="reviewId"
        employees={employees}
        columns={[
          { key: 'employeeId', label: 'Employee', render: (row) => nameLookup(row) },
          { key: 'cycleId', label: 'Cycle' },
          { key: 'reviewerEmployeeId', label: 'Reviewer' },
          { key: 'rating', label: 'Rating', render: (row) => row.rating == null ? '—' : `${row.rating}/5` },
          { key: 'status', label: 'Status', render: (row) => statusBadge(row.status) },
        ]}
        fields={[
          { key: 'employeeId', label: 'Employee', type: 'employee', required: true },
          { key: 'cycleId', label: 'Cycle ID', required: true, placeholder: 'Paste cycle ID from above' },
          { key: 'reviewerEmployeeId', label: 'Reviewer', type: 'employee' },
          { key: 'rating', label: 'Rating (1-5)', type: 'number' },
          { key: 'strengths', label: 'Strengths', type: 'textarea' },
          { key: 'improvements', label: 'Areas to improve', type: 'textarea' },
        ]}
        rowActions={(row, reload) => row.status === 'DRAFT' ?
          <button className="row-action approve" onClick={() => void submitReview(String(row.reviewId), reload)}>Submit</button> : null}
      />
    </div>
  );
}

async function submitReview(reviewId: string, reload: () => void) {
  try {
    const response = await fetch(`/api/reviews/${reviewId}/submit`, { method: 'POST' });
    if (!response.ok) {
      const body = await response.json().catch(() => null) as { message?: string } | null;
      throw new Error(body?.message || 'Submit failed');
    }
    reload();
  } catch (cause) {
    window.alert(cause instanceof Error ? cause.message : 'Submit failed');
  }
}
