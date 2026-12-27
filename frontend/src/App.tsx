import { useEffect, useState } from 'react';
import { departmentApi, employeeApi } from './api';
import { EmployeeDetail } from './components/EmployeeDetail';
import { EmployeeForm } from './components/EmployeeForm';
import { EmployeeList } from './components/EmployeeList';
import type { Department, Employee } from './types';

type FormState = { mode: 'create' } | { mode: 'edit'; employee: Employee };

function App() {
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
        <div className="nav-label">MANAGE</div>
        <button className="nav-item nav-active"><span className="nav-symbol">▦</span> Employees <span className="nav-count">{employees.length}</span></button>
        <div className="sidebar-bottom">
          <div className="connection-card"><span className={`connection-dot ${error ? 'offline' : ''}`} />
            <div><strong>{error ? 'API unavailable' : 'API connection'}</strong><small>{error ? 'Check backend status' : 'Spring Boot · localhost:8080'}</small></div>
          </div>
          <div className="user-profile"><div className="user-avatar">JD</div><div><strong>Jane Doe</strong><small>Administrator</small></div><span className="more">···</span></div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar"><div className="breadcrumbs">Company HQ <span>/</span> <strong>Employees</strong></div>
          <div className="topbar-actions"><span className={`api-status ${error ? 'api-offline' : ''}`}><i /> {error ? 'API unavailable' : 'API connected'}</span><button className="icon-button" title="Refresh employees" onClick={() => void refresh()}>↻</button></div>
        </header>
        <section className="page-content">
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

export default App;
