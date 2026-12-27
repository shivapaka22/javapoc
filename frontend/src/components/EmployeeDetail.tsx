import type { Employee } from '../types';

interface EmployeeDetailProps {
  employee: Employee | null;
  busy: boolean;
  onEdit: (employee: Employee) => void;
  onDelete: (employee: Employee) => void;
}

export function EmployeeDetail({ employee, busy, onEdit, onDelete }: EmployeeDetailProps) {
  return (
    <section className="panel detail-panel">
      {employee ? <>
        <div className="detail-cover"><span className="cover-orb orb-one"/><span className="cover-orb orb-two"/><div className="detail-actions"><button className="light-icon-button" title="Edit employee" onClick={() => onEdit(employee)}>✎</button><button className="light-icon-button danger-icon" title="Delete employee" disabled={busy} onClick={() => onDelete(employee)}>⌫</button></div>
          <div className="profile-avatar">{initials(employee)}</div><div className="profile-heading"><h2>{employee.firstName} {employee.lastName}</h2><p>{employee.jobTitle || 'Employee'} <span>·</span> {employee.department?.name || 'No department'}</p><span className={`status-pill ${employee.active ? 'is-active' : 'is-inactive'}`}><i />{employee.active ? 'Active' : 'Inactive'}</span></div>
        </div>
        <div className="detail-body"><div className="section-title">EMPLOYEE DETAILS</div>
          <div className="detail-grid"><Detail label="Employee ID" value={employee.employeeId} /><Detail label="Email" value="—" /><Detail label="Hire date" value={employee.hireDate || '—'} /><Detail label="Birth date" value={employee.birthDate || '—'} /><Detail label="Annual salary" value={money(employee.salary)} /><Detail label="Location" value={employee.address ? `${employee.address.city}, ${employee.address.state}` : '—'} /></div>
          <div className="section-divider"/><div className="section-title section-title-row">SKILLS <span>{employee.skills?.length || 0}</span></div>
          {employee.skills?.length ? <div className="chips">{employee.skills.map((skill) => <span className="chip" key={skill.name}>{skill.name}<b>{skill.proficiencyLevel}/5</b></span>)}</div> : <p className="muted-copy">No skills added.</p>}
          <div className="section-divider"/><div className="section-title section-title-row">PROJECTS <span>{employee.projects?.length || 0}</span></div>
          {employee.projects?.length ? employee.projects.map((project) => <div className="project-item" key={project.projectId}><span className="project-mark">◈</span><div><strong>{project.name}</strong><small>{project.startDate || 'Start date not set'} – {project.endDate || 'Ongoing'}</small></div></div>) : <p className="muted-copy">No projects assigned.</p>}
          <div className="section-divider"/><div className="section-title section-title-row">RECENT PAYROLL <span>{employee.payrollRecords?.length || 0}</span></div>
          {employee.payrollRecords?.length ? employee.payrollRecords.slice(0, 2).map((record) => {
            const netPay = record.netPay ?? record.grossPay - record.deductions;
            return <div className="payroll-item payroll-breakdown" key={`${record.periodStart}-${record.periodEnd}`}>
              <div className="payroll-period"><strong>{record.periodStart || 'Start'} – {record.periodEnd || 'End'}</strong><small>Payroll period</small></div>
              <div className="payroll-amount"><span>Gross pay</span><strong>{money(record.grossPay)}</strong></div>
              <div className="payroll-amount deduction"><span>Deductions</span><strong>-{money(record.deductions)}</strong></div>
              <div className="payroll-amount net"><span>Net pay</span><strong>{money(netPay)}</strong></div>
            </div>;
          }) : <p className="muted-copy">No payroll records.</p>}
        </div>
        <div className="detail-footer"><button className="secondary-button" onClick={() => onEdit(employee)}>Edit employee</button><span>Record synced with API</span></div>
      </> : <div className="empty-state detail-empty"><div className="empty-icon">♙</div><strong>Select an employee</strong><span>Choose a record from the directory to see details.</span></div>}
    </section>
  );
}

function initials(employee: Employee) {
  return `${employee.firstName?.[0] || ''}${employee.lastName?.[0] || ''}`.toUpperCase();
}

function Detail({ label, value }: { label: string; value: string }) {
  return <div className="detail-cell"><span>{label}</span><strong>{value}</strong></div>;
}

function money(value?: number) {
  if (value == null || !Number.isFinite(value)) return '—';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
}
