import { useEffect, useState } from 'react';
import { departmentApi, employeeApi } from './api';
import { EmployeeDetail } from './components/EmployeeDetail';
import { EmployeeForm } from './components/EmployeeForm';
import { EmployeeList } from './components/EmployeeList';
import { AttendancePage } from './pages/AttendancePage';
import { AuditPage } from './pages/AuditPage';
import { DocumentsPage } from './pages/DocumentsPage';
import { EventsPage } from './pages/EventsPage';
import { ExpensesPage } from './pages/ExpensesPage';
import { GoalsPage } from './pages/GoalsPage';
import { HeadcountPage } from './pages/HeadcountPage';
import { LeavePage } from './pages/LeavePage';
import { LoansPage } from './pages/LoansPage';
import { PayrollPage } from './pages/PayrollPage';
import { PerformancePage } from './pages/PerformancePage';
import { ReportsPage } from './pages/ReportsPage';
import { SalaryPage } from './pages/SalaryPage';
import type { Department, Employee } from './types';

type Page = 'employees' | 'leave' | 'attendance' | 'payroll' | 'expenses' | 'salary' | 'loans' | 'performance' | 'goals' | 'documents' | 'events' | 'headcount' | 'reports' | 'audit';
type FormState = { mode: 'create' } | { mode: 'edit'; employee: Employee };

const NAV: { label: string; items: { id: Page; label: string }[] }[] = [
  { label: 'PEOPLE', items: [{ id: 'employees', label: 'Employees' }] },
  { label: 'TIME', items: [{ id: 'leave', label: 'Leave' }, { id: 'attendance', label: 'Attendance' }] },
  { label: 'COMPENSATION', items: [{ id: 'payroll', label: 'Payroll' }, { id: 'expenses', label: 'Expenses' }, { id: 'salary', label: 'Salary history' }, { id: 'loans', label: 'Loans' }] },
  { label: 'TALENT', items: [{ id: 'performance', label: 'Performance' }, { id: 'goals', label: 'Goals' }, { id: 'documents', label: 'Documents' }] },
  { label: 'WORKFORCE', items: [{ id: 'events', label: 'Employee events' }, { id: 'headcount', label: 'Headcount plans' }] },
  { label: 'INSIGHTS', items: [{ id: 'reports', label: 'Reports' }, { id: 'audit', label: 'Audit trail' }] },
];

const PAGE_TITLES: Record<Page, string> = {
  employees: 'Employees', leave: 'Leave', attendance: 'Attendance', payroll: 'Payroll',
  expenses: 'Expenses', salary: 'Salary history', loans: 'Loans', performance: 'Performance',
  goals: 'Goals', documents: 'Documents', events: 'Employee events', headcount: 'Headcount plans',
  reports: 'Reports', audit: 'Audit trail',
};

function App() {
  const [page, setPage] = useState<Page>('employees');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [formState, setFormState] = useState<FormState | null>(null);

  const selected = employees.find((employee) => employee.employeeId === selectedId) || employees[0] || null;

  async function refresh(preferredId?: string) {
    setLoading(true);
    setError('');
    try {
      const result = await employeeApi.list();
      setEmployees(result);
      setSelectedId((current) => {
        const wanted = preferredId || current;
        return wanted && result.some((employee) => employee.employeeId === wanted)
          ? wanted : result[0]?.employeeId || null;
      });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not connect to the API.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refresh();
    departmentApi.list()
      .then(setDepartments)
      .catch(() => setDepartments([]));
  }, []);

  function openCreate() {
    setError('');
    setNotice('');
    setFormState({ mode: 'create' });
  }

  function openEdit(employee: Employee) {
    setError('');
    setNotice('');
    setFormState({ mode: 'edit', employee });
  }

  function handleSaved(saved: Employee) {
    setFormState(null);
    setNotice(formState?.mode === 'edit' ? 'Employee changes saved.' : 'Employee created.');
    void refresh(saved.employeeId);
  }

  async function deleteEmployee(employee: Employee) {
    if (!window.confirm(`Delete ${employee.firstName} ${employee.lastName}? This cannot be undone.`)) return;
    setBusy(true);
    setError('');
    try {
      await employeeApi.remove(employee.employeeId);
      setNotice(`${employee.firstName} ${employee.lastName} deleted.`);
      await refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not delete employee.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#home" aria-label="People Desk home">
          <span className="brand-mark">P</span><span>people<span className="brand-light">desk</span></span>
        </a>
        <div className="workspace-label">WORKSPACE</div>
        <button className="workspace-switch"><span className="workspace-icon">C</span><span>Company HQ</span><span className="chevron">⌄</span></button>
        {NAV.map((section) => <div key={section.label}>
          <div className="nav-label">{section.label}</div>
          {section.items.map((item) => <button key={item.id} className={`nav-item ${page === item.id ? 'nav-active' : ''}`} onClick={() => setPage(item.id)}>
            <span className="nav-symbol">{NAV_SYMBOLS[item.id]}</span> {item.label}
            {item.id === 'employees' && <span className="nav-count">{employees.length}</span>}
          </button>)}
        </div>)}
        <div className="sidebar-bottom">
          <div className="connection-card"><span className={`connection-dot ${error ? 'offline' : ''}`} />
            <div><strong>{error ? 'API unavailable' : 'API connection'}</strong><small>{error ? 'Check backend status' : 'Spring Boot · localhost:8080'}</small></div>
          </div>
          <div className="user-profile"><div className="user-avatar">JD</div><div><strong>Jane Doe</strong><small>Administrator</small></div><span className="more">···</span></div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar"><div className="breadcrumbs">Company HQ <span>/</span> <strong>{PAGE_TITLES[page]}</strong></div>
          <div className="topbar-actions"><span className={`api-status ${error ? 'api-offline' : ''}`}><i /> {error ? 'API unavailable' : 'API connected'}</span>{page === 'employees' && <button className="icon-button" title="Refresh employees" onClick={() => void refresh()}>↻</button>}</div>
        </header>
        <section className="page-content">
          {page !== 'employees' && renderModule(page, { employees, departments, onNotice: setNotice })}
          {page === 'employees' && <>
            <div className="page-heading"><div><div className="eyebrow">PEOPLE OPERATIONS</div><h1>Employees</h1><p>Manage your people, teams, and employee records.</p></div>
              <button className="primary-button" onClick={openCreate}><span>＋</span> Add employee</button></div>

            {error && <div className="alert alert-error"><span>!</span><div><strong>Request failed</strong><p>{error}. Make sure the Spring Boot API and MongoDB are running.</p></div><button onClick={() => setError('')}>×</button></div>}
            {notice && <div className="alert alert-success"><span>✓</span>{notice}<button onClick={() => setNotice('')}>×</button></div>}

            <div className="summary-grid">
              <div className="summary-card"><div className="summary-icon violet">♙</div><div><span>Total employees</span><strong>{employees.length}</strong></div><small className="summary-note">in your workspace</small></div>
              <div className="summary-card"><div className="summary-icon green">✓</div><div><span>Active</span><strong>{employees.filter((person) => person.active).length}</strong></div><small className="summary-note">currently employed</small></div>
              <div className="summary-card"><div className="summary-icon amber">⌖</div><div><span>Departments</span><strong>{departments.length || new Set(employees.map((person) => person.department?.departmentId).filter(Boolean)).size}</strong></div><small className="summary-note">represented</small></div>
            </div>

            <div className="content-grid">
              <EmployeeList
                employees={employees}
                search={search}
                loading={loading}
                selectedId={selected?.employeeId || null}
                onSearchChange={setSearch}
                onSelect={setSelectedId}
                onRefresh={() => void refresh()}
              />
              <EmployeeDetail
                employee={selected}
                busy={busy}
                onEdit={openEdit}
                onDelete={(employee) => void deleteEmployee(employee)}
              />
            </div>
          </>}
        </section>
      </main>

      {formState && <EmployeeForm
        employee={formState.mode === 'edit' ? formState.employee : null}
        departments={departments}
        employees={employees}
        onClose={() => setFormState(null)}
        onSaved={handleSaved}
      />}
    </div>
  );
}

const NAV_SYMBOLS: Record<Page, string> = {
  employees: '♙', leave: '☀', attendance: '◷', payroll: '$', expenses: '◈',
  salary: '↗', loans: '◍', performance: '★', goals: '◎', documents: '▤',
  events: '⇄', headcount: '⌖', reports: '◔', audit: '≡',
};

function renderModule(page: Page, props: { employees: Employee[]; departments: Department[]; onNotice: (message: string) => void }) {
  switch (page) {
    case 'leave': return <LeavePage employees={props.employees} />;
    case 'attendance': return <AttendancePage employees={props.employees} />;
    case 'payroll': return <PayrollPage employees={props.employees} />;
    case 'expenses': return <ExpensesPage employees={props.employees} />;
    case 'salary': return <SalaryPage employees={props.employees} />;
    case 'loans': return <LoansPage employees={props.employees} />;
    case 'performance': return <PerformancePage employees={props.employees} />;
    case 'goals': return <GoalsPage employees={props.employees} />;
    case 'documents': return <DocumentsPage employees={props.employees} />;
    case 'events': return <EventsPage employees={props.employees} />;
    case 'headcount': return <HeadcountPage />;
    case 'reports': return <ReportsPage />;
    case 'audit': return <AuditPage />;
    default: return null;
  }
}

export default App;
