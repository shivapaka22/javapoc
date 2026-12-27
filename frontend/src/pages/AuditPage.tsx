import { CrudPage } from '../components/CrudPage';

export function AuditPage() {
  return (
    <CrudPage
      title="Audit trail"
      subtitle="Who changed what and when — employee create/update/delete events."
      endpoint="/api/audit-events"
      idKey="eventId"
      readOnly
      columns={[
        { key: 'occurredAt', label: 'When', render: (row) => row.occurredAt ? String(row.occurredAt).replace('T', ' ').slice(0, 19) : '—' },
        { key: 'entityType', label: 'Entity' },
        { key: 'entityId', label: 'Entity ID' },
        { key: 'action', label: 'Action' },
        { key: 'details', label: 'Details' },
      ]}
    />
  );
}
