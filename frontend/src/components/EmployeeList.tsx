import type { Employee } from '../types';

interface EmployeeListProps {
  employees: Employee[];
  search: string;
  loading: boolean;
  selectedId: string | null;
  onSearchChange: (value: string) => void;
  onSelect: (employeeId: string) => void;
  onRefresh: () => void;
}

export function EmployeeList({ employees, search, loading, selectedId, onSearchChange, onSelect, onRefresh }: EmployeeListProps) {
  const normalized = search.trim().toLowerCase();
  const filtered = normalized
    ? employees.filter((employee) => `${employee.firstName} ${employee.lastName} ${employee.employeeId} ${employee.jobTitle}`
        .toLowerCase().includes(normalized))
    : employees;

  return (
    <section className="panel employee-panel">
      <div className="panel-header"><div><h2>Team directory</h2><p>{filtered.length} records</p></div><div className="search-box"><span>⌕</span><input value={search} onChange={(event) => onSearchChange(event.target.value)} placeholder="Search employees..." /></div></div>
      {loading ? <div className="empty-state"><div className="loader" />Loading employees…</div> : filtered.length === 0 ?
        <div className="empty-state"><div className="empty-icon">♙</div><strong>{employees.length ? 'No matching employees' : 'No employees yet'}</strong><span>{employees.length ? 'Try another search.' : 'Create an employee record to get started.'}</span></div> :
        <div className="employee-list">{filtered.map((employee) => <button key={employee.employeeId} className={`employee-row ${selectedId === employee.employeeId ? 'selected' : ''}`} onClick={() => onSelect(employee.employeeId)}>
          <span className={`avatar avatar-${employee.employeeId.charCodeAt(employee.employeeId.length - 1) % 5}`}>{initials(employee)}</span>
          <span className="employee-row-copy"><strong>{employee.firstName} {employee.lastName}</strong><small>{employee.jobTitle || 'No title'} · {employee.department?.name || 'No department'}</small></span>
          <span className={`status-pill ${employee.active ? 'is-active' : 'is-inactive'}`}><i />{employee.active ? 'Active' : 'Inactive'}</span>
        </button>)}</div>}
      <div className="panel-footer"><span>Showing {filtered.length} of {employees.length}</span><button className="text-button" onClick={onRefresh}>Refresh list ↻</button></div>
    </section>
  );
}

function initials(employee: Employee) {
  return `${employee.firstName?.[0] || ''}${employee.lastName?.[0] || ''}`.toUpperCase();
}
