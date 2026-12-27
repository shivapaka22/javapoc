import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import {
  fetchCities,
  fetchCountries,
  fetchPostalCodes,
  fetchStates,
  resolveCountryName,
  resolveStateName,
  type CountryOption,
  type StateOption,
} from './addressApi';
import { employeeApi } from './api';
import type { Employee, EmployeePayload, PayrollRecord, Project, Skill } from './types';

type PayrollEntry = Omit<PayrollRecord, 'netPay' | 'periodStart' | 'periodEnd'> & {
  periodStart: string;
  periodEnd: string;
};

const SKILL_OPTIONS = [
  'Java', 'MongoDB', 'SQL', 'Financial Analysis', 'Excel', 'Python',
  'Product Analytics', 'UX Design', 'Figma', 'Communication',
];

const PROJECT_OPTIONS: Project[] = [
  { projectId: 'P100', name: 'Customer Platform', startDate: '2025-01-15', endDate: '2025-12-31' },
  { projectId: 'P200', name: 'Inventory Insights', startDate: '2026-02-01', endDate: '2026-11-30' },
  { projectId: 'P300', name: 'Mobile Experience', startDate: '2026-03-01', endDate: '2026-12-15' },
];

const DEPARTMENTS: NonNullable<Employee['department']>[] = [
  { departmentId: 'D10', name: 'Engineering', managerEmployeeId: 'E1001' },
  { departmentId: 'D20', name: 'Finance', managerEmployeeId: 'E1003' },
  { departmentId: 'D30', name: 'Product', managerEmployeeId: 'E1004' },
  { departmentId: 'D40', name: 'Design', managerEmployeeId: 'E1005' },
];

const JOB_TITLES = [
  'Engineering Manager',
  'Software Engineer',
  'Finance Manager',
  'Product Analyst',
  'UX Designer',
];

const PAYROLL_PERIODS = [
  { value: '2026-10', label: 'October 2026', end: '2026-10-31' },
  { value: '2026-11', label: 'November 2026', end: '2026-11-30' },
  { value: '2026-12', label: 'December 2026', end: '2026-12-31' },
];

interface EmployeeForm {
  employeeId: string;
  firstName: string;
  lastName: string;
  birthDate: string;
  hireDate: string;
  jobTitle: string;
  salary: string;
  active: boolean;
  address: NonNullable<Employee['address']>;
  department: NonNullable<Employee['department']>;
  skills: Skill[];
  projects: Project[];
  payrollRecords: PayrollEntry[];
  skillChoice: string;
  projectChoice: string;
  payrollChoice: string;
}

const blankForm = (): EmployeeForm => ({
  employeeId: '', firstName: '', lastName: '', birthDate: '', hireDate: '', jobTitle: '', salary: '0', active: true,
  address: { street: '', city: '', state: '', postalCode: '', country: '' },
  department: { departmentId: '', name: '', managerEmployeeId: '' },
  skills: [], projects: [], payrollRecords: [], skillChoice: '', projectChoice: '', payrollChoice: '',
});

function formFromEmployee(employee: Employee): EmployeeForm {
  return {
    employeeId: employee.employeeId,
    firstName: employee.firstName,
    lastName: employee.lastName,
    birthDate: employee.birthDate || '',
    hireDate: employee.hireDate || '',
    jobTitle: employee.jobTitle || '',
    salary: String(employee.salary ?? 0),
    active: employee.active,
    address: employee.address || { street: '', city: '', state: '', postalCode: '', country: '' },
    department: employee.department || { departmentId: '', name: '', managerEmployeeId: '' },
    skills: [...(employee.skills || [])],
    projects: [...(employee.projects || [])],
    payrollRecords: (employee.payrollRecords || []).map((record) => ({
      periodStart: record.periodStart || '',
      periodEnd: record.periodEnd || '',
      grossPay: record.grossPay,
      deductions: record.deductions,
    })),
    skillChoice: '',
    projectChoice: '',
    payrollChoice: '',
  };
}

function toPayload(form: EmployeeForm): EmployeePayload {
  const addressFilled = Object.values(form.address).some((value) => value.trim());
  const departmentFilled = Boolean(form.department.departmentId.trim() || form.department.name.trim());
  return {
    employeeId: form.employeeId.trim(),
    firstName: form.firstName.trim(),
    lastName: form.lastName.trim(),
    birthDate: form.birthDate || null,
    hireDate: form.hireDate || null,
    jobTitle: form.jobTitle.trim(),
    salary: Number(form.salary),
    active: form.active,
    address: addressFilled ? form.address : null,
    department: departmentFilled ? form.department : null,
    skills: form.skills,
    projects: form.projects,
    payrollRecords: form.payrollRecords,
  };
}

function initials(employee: Employee) {
  return `${employee.firstName?.[0] || ''}${employee.lastName?.[0] || ''}`.toUpperCase();
}

function App() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [form, setForm] = useState<EmployeeForm | null>(null);
  const [editing, setEditing] = useState(false);
  const [countries, setCountries] = useState<CountryOption[]>([]);
  const [states, setStates] = useState<StateOption[]>([]);
  const [cities, setCities] = useState<string[]>([]);
  const [postalCodes, setPostalCodes] = useState<string[]>([]);
  const [addressStatus, setAddressStatus] = useState('');
  const formOpen = form !== null;

  const selected = employees.find((employee) => employee.employeeId === selectedId) || employees[0] || null;
  const filteredEmployees = useMemo(() => {
    const normalized = search.trim().toLowerCase();
    if (!normalized) return employees;
    return employees.filter((employee) => `${employee.firstName} ${employee.lastName} ${employee.employeeId} ${employee.jobTitle}`
      .toLowerCase().includes(normalized));
  }, [employees, search]);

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

  const departmentOptions = useMemo(() => {
    const options = new Map(DEPARTMENTS.map((department) => [department.departmentId, { ...department }]));
    for (const employee of employees) {
      const department = employee.department;
      if (department?.departmentId && !options.has(department.departmentId)) {
        options.set(department.departmentId, {
          departmentId: department.departmentId,
          name: department.name || '',
          managerEmployeeId: department.managerEmployeeId || '',
        });
      }
    }
    const current = form?.department;
    if (current?.departmentId && !options.has(current.departmentId)) {
      options.set(current.departmentId, {
        departmentId: current.departmentId,
        name: current.name || '',
        managerEmployeeId: current.managerEmployeeId || '',
      });
    }
    return [...options.values()].sort((left, right) => left.departmentId.localeCompare(right.departmentId));
  }, [employees, form?.department]);

  const jobTitleOptions = useMemo(() => {
    const titles = new Set(JOB_TITLES);
    for (const employee of employees) {
      if (employee.jobTitle) titles.add(employee.jobTitle);
    }
    if (form?.jobTitle) titles.add(form.jobTitle);
    return [...titles].sort((left, right) => left.localeCompare(right));
  }, [employees, form?.jobTitle]);

  const managerOptions = useMemo(() => {
    const options = employees.map((employee) => ({
      id: employee.employeeId,
      label: `${employee.employeeId} · ${employee.firstName} ${employee.lastName}`,
    }));
    const currentManager = form?.department.managerEmployeeId;
    if (currentManager && !options.some((option) => option.id === currentManager)) {
      options.push({ id: currentManager, label: currentManager });
    }
    return options.sort((left, right) => left.id.localeCompare(right.id));
  }, [employees, form?.department.managerEmployeeId]);

  const stateOptions = useMemo(() => {
    const names = states.map((state) => state.name);
    const current = form?.address.state;
    if (current && !names.includes(current)) return [current, ...names];
    return names;
  }, [states, form?.address.state]);

  const cityOptions = useMemo(() => {
    const current = form?.address.city;
    if (current && !cities.includes(current)) return [current, ...cities];
    return cities;
  }, [cities, form?.address.city]);

  const postalOptions = useMemo(() => {
    const current = form?.address.postalCode;
    if (current && !postalCodes.includes(current)) return [current, ...postalCodes];
    return postalCodes;
  }, [postalCodes, form?.address.postalCode]);

  useEffect(() => { void refresh(); }, []);

  useEffect(() => {
    if (!formOpen) return;
    let cancelled = false;
    setAddressStatus('');
    fetchCountries()
      .then((result) => {
        if (cancelled) return;
        setCountries(result);
        setForm((current) => {
          if (!current?.address.country) return current;
          const resolved = resolveCountryName(current.address.country, result);
          if (!resolved || resolved === current.address.country) return current;
          return { ...current, address: { ...current.address, country: resolved } };
        });
      })
      .catch(() => {
        if (!cancelled) setAddressStatus('Country list is unavailable. You can still type a street.');
      });
    return () => { cancelled = true; };
  }, [formOpen]);

  useEffect(() => {
    const country = form?.address.country || '';
    if (!country) {
      setStates([]);
      return;
    }
    let cancelled = false;
    fetchStates(country)
      .then((result) => {
        if (cancelled) return;
        setStates(result);
        setForm((current) => {
          if (!current?.address.state) return current;
          const resolved = resolveStateName(current.address.state, result);
          if (!resolved || resolved === current.address.state) return current;
          return { ...current, address: { ...current.address, state: resolved } };
        });
      })
      .catch(() => {
        if (!cancelled) {
          setStates([]);
          setAddressStatus('Could not load states for that country.');
        }
      });
    return () => { cancelled = true; };
  }, [form?.address.country]);

  useEffect(() => {
    const country = form?.address.country || '';
    const state = form?.address.state || '';
    if (!country || !state) {
      setCities([]);
      return;
    }
    if (states.length > 0 && !states.some((item) => item.name === state)) return;
    let cancelled = false;
    fetchCities(country, state)
      .then((result) => { if (!cancelled) setCities(result); })
      .catch(() => {
        if (!cancelled) {
          setCities([]);
          setAddressStatus('Could not load cities for that state.');
        }
      });
    return () => { cancelled = true; };
  }, [form?.address.country, form?.address.state, states]);

  useEffect(() => {
    const country = countries.find((item) => item.name === form?.address.country);
    const state = states.find((item) => item.name === form?.address.state);
    const city = form?.address.city || '';
    if (!country || !state?.stateCode || !city) {
      setPostalCodes([]);
      return;
    }
    let cancelled = false;
    fetchPostalCodes(country.iso2, state.stateCode, city)
      .then((result) => { if (!cancelled) setPostalCodes(result); })
      .catch(() => { if (!cancelled) setPostalCodes([]); });
    return () => { cancelled = true; };
  }, [countries, states, form?.address.country, form?.address.state, form?.address.city]);

  function openCreate() {
    setError('');
    setNotice('');
    setEditing(false);
    setForm(blankForm());
  }

  function openEdit(employee: Employee) {
    setError('');
    setNotice('');
    setEditing(true);
    setForm(formFromEmployee(employee));
  }

  function updateForm<K extends keyof EmployeeForm>(key: K, value: EmployeeForm[K]) {
    setForm((current) => current ? { ...current, [key]: value } : current);
  }

  function updateAddress(key: keyof EmployeeForm['address'], value: string) {
    setForm((current) => current ? { ...current, address: { ...current.address, [key]: value } } : current);
  }

  function updateDepartment(key: keyof EmployeeForm['department'], value: string) {
    setForm((current) => current ? { ...current, department: { ...current.department, [key]: value } } : current);
  }

  function selectDepartment(departmentId: string) {
    const match = departmentOptions.find((department) => department.departmentId === departmentId);
    setForm((current) => current ? {
      ...current,
      department: {
        departmentId,
        name: match?.name || '',
        managerEmployeeId: current.department.managerEmployeeId,
      },
    } : current);
  }

  function selectCountry(country: string) {
    setStates([]);
    setCities([]);
    setPostalCodes([]);
    setAddressStatus('');
    setForm((current) => current ? {
      ...current,
      address: { ...current.address, country, state: '', city: '', postalCode: '' },
    } : current);
  }

  function selectState(state: string) {
    setCities([]);
    setPostalCodes([]);
    setAddressStatus('');
    setForm((current) => current ? {
      ...current,
      address: { ...current.address, state, city: '', postalCode: '' },
    } : current);
  }

  function selectCity(city: string) {
    setPostalCodes([]);
    setForm((current) => current ? {
      ...current,
      address: { ...current.address, city, postalCode: '' },
    } : current);
  }

  function addSkill() {
    if (!form || !form.skillChoice) return;
    if (form.skills.some((skill) => skill.name === form.skillChoice)) {
      setError('That skill is already selected.');
      return;
    }
    updateForm('skills', [...form.skills, { name: form.skillChoice, proficiencyLevel: 3 }]);
    updateForm('skillChoice', '');
    setError('');
  }

  function addProject() {
    if (!form || !form.projectChoice) return;
    const project = PROJECT_OPTIONS.find((option) => option.projectId === form.projectChoice);
    if (!project) return;
    if (form.projects.some((item) => item.projectId === project.projectId)) {
      setError('That project is already selected.');
      return;
    }
    updateForm('projects', [...form.projects, project]);
    updateForm('projectChoice', '');
    setError('');
  }

  function addPayrollRecord() {
    if (!form || !form.payrollChoice) return;
    const period = PAYROLL_PERIODS.find((option) => option.value === form.payrollChoice);
    if (!period) return;
    const periodStart = `${period.value}-01`;
    if (form.payrollRecords.some((record) => record.periodStart === periodStart)) {
      setError('That payroll period is already selected.');
      return;
    }
    const monthlyGross = Number((Number(form.salary || 0) / 12).toFixed(2));
    updateForm('payrollRecords', [...form.payrollRecords, {
      periodStart,
      periodEnd: period.end,
      grossPay: monthlyGross,
      deductions: 0,
    }]);
    updateForm('payrollChoice', '');
    setError('');
  }

  function removeSkill(index: number) {
    if (form) updateForm('skills', form.skills.filter((_, itemIndex) => itemIndex !== index));
  }

  function removeProject(projectId: string) {
    if (form) updateForm('projects', form.projects.filter((project) => project.projectId !== projectId));
  }

  function removePayrollRecord(index: number) {
    if (form) updateForm('payrollRecords', form.payrollRecords.filter((_, itemIndex) => itemIndex !== index));
  }

  async function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form) return;
    setBusy(true);
    setError('');
    try {
      const payload = toPayload(form);
      if (!payload.employeeId || !payload.firstName || !payload.lastName) {
        throw new Error('Employee ID, first name, and last name are required.');
      }
      if (!Number.isFinite(payload.salary) || payload.salary < 0) {
        throw new Error('Salary must be a valid non-negative number.');
      }
      const saved = editing
        ? await employeeApi.update(payload.employeeId, payload)
        : await employeeApi.create(payload);
      setForm(null);
      setNotice(editing ? 'Employee changes saved.' : 'Employee created.');
      await refresh(saved.employeeId);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not save employee.');
    } finally {
      setBusy(false);
    }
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
            <div className="summary-card"><div className="summary-icon amber">⌖</div><div><span>Departments</span><strong>{new Set(employees.map((person) => person.department?.departmentId).filter(Boolean)).size}</strong></div><small className="summary-note">represented</small></div>
          </div>

          <div className="content-grid">
            <section className="panel employee-panel">
              <div className="panel-header"><div><h2>Team directory</h2><p>{filteredEmployees.length} records</p></div><div className="search-box"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search employees..." /></div></div>
              {loading ? <div className="empty-state"><div className="loader" />Loading employees…</div> : filteredEmployees.length === 0 ?
                <div className="empty-state"><div className="empty-icon">♙</div><strong>{employees.length ? 'No matching employees' : 'No employees yet'}</strong><span>{employees.length ? 'Try another search.' : 'Create an employee record to get started.'}</span></div> :
                <div className="employee-list">{filteredEmployees.map((employee) => <button key={employee.employeeId} className={`employee-row ${selected?.employeeId === employee.employeeId ? 'selected' : ''}`} onClick={() => setSelectedId(employee.employeeId)}>
                  <span className={`avatar avatar-${employee.employeeId.charCodeAt(employee.employeeId.length - 1) % 5}`}>{initials(employee)}</span>
                  <span className="employee-row-copy"><strong>{employee.firstName} {employee.lastName}</strong><small>{employee.jobTitle || 'No title'} · {employee.department?.name || 'No department'}</small></span>
                  <span className={`status-pill ${employee.active ? 'is-active' : 'is-inactive'}`}><i />{employee.active ? 'Active' : 'Inactive'}</span>
                </button>)}</div>}
              <div className="panel-footer"><span>Showing {filteredEmployees.length} of {employees.length}</span><button className="text-button" onClick={() => void refresh()}>Refresh list ↻</button></div>
            </section>

            <section className="panel detail-panel">
              {selected ? <>
                <div className="detail-cover"><span className="cover-orb orb-one"/><span className="cover-orb orb-two"/><div className="detail-actions"><button className="light-icon-button" title="Edit employee" onClick={() => openEdit(selected)}>✎</button><button className="light-icon-button danger-icon" title="Delete employee" disabled={busy} onClick={() => void deleteEmployee(selected)}>⌫</button></div>
                  <div className="profile-avatar">{initials(selected)}</div><div className="profile-heading"><h2>{selected.firstName} {selected.lastName}</h2><p>{selected.jobTitle || 'Employee'} <span>·</span> {selected.department?.name || 'No department'}</p><span className={`status-pill ${selected.active ? 'is-active' : 'is-inactive'}`}><i />{selected.active ? 'Active' : 'Inactive'}</span></div>
                </div>
                <div className="detail-body"><div className="section-title">EMPLOYEE DETAILS</div>
                  <div className="detail-grid"><Detail label="Employee ID" value={selected.employeeId} /><Detail label="Email" value="—" /><Detail label="Hire date" value={selected.hireDate || '—'} /><Detail label="Birth date" value={selected.birthDate || '—'} /><Detail label="Annual salary" value={money(selected.salary)} /><Detail label="Location" value={selected.address ? `${selected.address.city}, ${selected.address.state}` : '—'} /></div>
                  <div className="section-divider"/><div className="section-title section-title-row">SKILLS <span>{selected.skills?.length || 0}</span></div>
                  {selected.skills?.length ? <div className="chips">{selected.skills.map((skill) => <span className="chip" key={skill.name}>{skill.name}<b>{skill.proficiencyLevel}/5</b></span>)}</div> : <p className="muted-copy">No skills added.</p>}
                  <div className="section-divider"/><div className="section-title section-title-row">PROJECTS <span>{selected.projects?.length || 0}</span></div>
                  {selected.projects?.length ? selected.projects.map((project) => <div className="project-item" key={project.projectId}><span className="project-mark">◈</span><div><strong>{project.name}</strong><small>{project.startDate || 'Start date not set'} – {project.endDate || 'Ongoing'}</small></div></div>) : <p className="muted-copy">No projects assigned.</p>}
                  <div className="section-divider"/><div className="section-title section-title-row">RECENT PAYROLL <span>{selected.payrollRecords?.length || 0}</span></div>
                  {selected.payrollRecords?.length ? selected.payrollRecords.slice(0, 2).map((record) => {
                    const netPay = record.netPay ?? record.grossPay - record.deductions;
                    return <div className="payroll-item payroll-breakdown" key={`${record.periodStart}-${record.periodEnd}`}>
                      <div className="payroll-period"><strong>{record.periodStart || 'Start'} – {record.periodEnd || 'End'}</strong><small>Payroll period</small></div>
                      <div className="payroll-amount"><span>Gross pay</span><strong>{money(record.grossPay)}</strong></div>
                      <div className="payroll-amount deduction"><span>Deductions</span><strong>-{money(record.deductions)}</strong></div>
                      <div className="payroll-amount net"><span>Net pay</span><strong>{money(netPay)}</strong></div>
                    </div>;
                  }) : <p className="muted-copy">No payroll records.</p>}
                </div>
                <div className="detail-footer"><button className="secondary-button" onClick={() => openEdit(selected)}>Edit employee</button><span>Record synced with API</span></div>
              </> : <div className="empty-state detail-empty"><div className="empty-icon">♙</div><strong>Select an employee</strong><span>Choose a record from the directory to see details.</span></div>}
            </section>
          </div>
        </section>
      </main>

      {form && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !busy) setForm(null); }}>
        <form className="employee-modal" onSubmit={(event) => void submitForm(event)}>
          <div className="modal-header"><div><div className="eyebrow">EMPLOYEE RECORD</div><h2>{editing ? 'Edit employee' : 'Add employee'}</h2></div><button type="button" className="close-button" onClick={() => setForm(null)}>×</button></div>
          <div className="modal-body">
            <div className="form-section-title">BASIC INFORMATION</div>
            <div className="form-grid"><Field label="Employee ID" required><input required disabled={editing} value={form.employeeId} onChange={(event) => updateForm('employeeId', event.target.value)} placeholder="e.g. E1006" /></Field>
              <Field label="Job title"><select value={form.jobTitle} onChange={(event) => updateForm('jobTitle', event.target.value)}><option value="">Select a job title…</option>{jobTitleOptions.map((title) => <option key={title} value={title}>{title}</option>)}</select></Field>
              <Field label="First name" required><input required value={form.firstName} onChange={(event) => updateForm('firstName', event.target.value)} placeholder="First name" /></Field>
              <Field label="Last name" required><input required value={form.lastName} onChange={(event) => updateForm('lastName', event.target.value)} placeholder="Last name" /></Field>
              <Field label="Birth date"><input type="date" value={form.birthDate} onChange={(event) => updateForm('birthDate', event.target.value)} /></Field>
              <Field label="Hire date"><input type="date" value={form.hireDate} onChange={(event) => updateForm('hireDate', event.target.value)} /></Field>
              <Field label="Annual salary"><input type="number" min="0" step="0.01" value={form.salary} onChange={(event) => updateForm('salary', event.target.value)} /></Field>
              <label className="active-toggle"><input type="checkbox" checked={form.active} onChange={(event) => updateForm('active', event.target.checked)} /><span>Active employee</span></label>
            </div>
            <div className="form-section-title">ADDRESS & DEPARTMENT</div>
            <p className="form-hint">Country, state, city, and postal code come from CountriesNow and Zippopotam. Choosing a department ID fills in the department name.</p>
            {addressStatus && <p className="form-hint">{addressStatus}</p>}
            <div className="form-grid">
              <Field label="Country"><select aria-label="Country" value={form.address.country} onChange={(event) => selectCountry(event.target.value)}><option value="">Select a country…</option>{countries.map((country) => <option key={country.iso2} value={country.name}>{country.name}</option>)}{form.address.country && !countries.some((country) => country.name === form.address.country) && <option value={form.address.country}>{form.address.country}</option>}</select></Field>
              <Field label="State"><select aria-label="State" value={form.address.state} disabled={!form.address.country} onChange={(event) => selectState(event.target.value)}><option value="">{form.address.country ? 'Select a state…' : 'Select a country first'}</option>{stateOptions.map((state) => <option key={state} value={state}>{state}</option>)}</select></Field>
              <Field label="City"><select aria-label="City" value={form.address.city} disabled={!form.address.state} onChange={(event) => selectCity(event.target.value)}><option value="">{form.address.state ? 'Select a city…' : 'Select a state first'}</option>{cityOptions.map((city) => <option key={city} value={city}>{city}</option>)}</select></Field>
              <Field label="Postal code"><select aria-label="Postal code" value={form.address.postalCode} disabled={!form.address.city} onChange={(event) => updateAddress('postalCode', event.target.value)}><option value="">{form.address.city ? (postalOptions.length ? 'Select a postal code…' : 'No postal codes for this city') : 'Select a city first'}</option>{postalOptions.map((code) => <option key={code} value={code}>{code}</option>)}</select></Field>
              <Field label="Street"><input value={form.address.street} onChange={(event) => updateAddress('street', event.target.value)} placeholder="Street address" /></Field>
              <Field label="Department ID"><select aria-label="Department ID" value={form.department.departmentId} onChange={(event) => selectDepartment(event.target.value)}><option value="">Select a department…</option>{departmentOptions.map((department) => <option key={department.departmentId} value={department.departmentId}>{department.departmentId}</option>)}</select></Field>
              <Field label="Department name"><input readOnly value={form.department.name} placeholder="Filled from the department ID" /></Field>
              <Field label="Manager employee ID"><select aria-label="Manager employee ID" value={form.department.managerEmployeeId} onChange={(event) => updateDepartment('managerEmployeeId', event.target.value)}><option value="">Select a manager…</option>{managerOptions.map((manager) => <option key={manager.id} value={manager.id}>{manager.label}</option>)}</select></Field>
            </div>
            <div className="form-section-title">SKILLS</div>
            <div className="record-add"><select aria-label="Choose a skill" value={form.skillChoice} onChange={(event) => updateForm('skillChoice', event.target.value)}><option value="">Choose a skill…</option>{SKILL_OPTIONS.filter((name) => !form.skills.some((skill) => skill.name === name)).map((name) => <option key={name} value={name}>{name}</option>)}</select><button type="button" className="secondary-button" onClick={addSkill} disabled={!form.skillChoice}>Add skill</button></div>
            {form.skills.length ? <div className="skill-editor-list">{form.skills.map((skill, index) => <div className="skill-editor-card" key={`${skill.name}-${index}`}><span className="skill-editor-mark">{skill.name.slice(0, 1).toUpperCase()}</span><div className="skill-editor-name"><strong>{skill.name}</strong><small>Employee skill</small></div><label className="skill-level-field"><span>Proficiency</span><select aria-label={`${skill.name} proficiency`} value={skill.proficiencyLevel} onChange={(event) => updateForm('skills', form.skills.map((item, itemIndex) => itemIndex === index ? { ...item, proficiencyLevel: Number(event.target.value) } : item))}>{[1, 2, 3, 4, 5].map((level) => <option key={level} value={level}>{level} / 5</option>)}</select></label><button type="button" className="skill-remove" aria-label={`Remove ${skill.name}`} onClick={() => removeSkill(index)}>×</button></div>)}</div> : <p className="form-hint">No skills selected.</p>}

            <div className="form-section-title">PROJECTS</div>
            <div className="record-add"><select aria-label="Choose a project" value={form.projectChoice} onChange={(event) => updateForm('projectChoice', event.target.value)}><option value="">Choose a project…</option>{PROJECT_OPTIONS.filter((project) => !form.projects.some((item) => item.projectId === project.projectId)).map((project) => <option key={project.projectId} value={project.projectId}>{project.name} · {project.projectId}</option>)}</select><button type="button" className="secondary-button" onClick={addProject} disabled={!form.projectChoice}>Add project</button></div>
            {form.projects.length ? <div className="selected-records">{form.projects.map((project) => <div className="selected-record" key={project.projectId}><div className="selected-record-title"><strong>{project.name}</strong><small>{project.projectId} · {project.startDate || 'No start date'} – {project.endDate || 'Ongoing'}</small></div><button type="button" className="remove-record" aria-label={`Remove ${project.name}`} onClick={() => removeProject(project.projectId)}>×</button></div>)}</div> : <p className="form-hint">No projects selected.</p>}

            <div className="form-section-title">PAYROLL RECORDS</div>
            <div className="record-add"><select aria-label="Choose a payroll period" disabled={editing} value={form.payrollChoice} onChange={(event) => updateForm('payrollChoice', event.target.value)}><option value="">{editing ? 'Pay period locked while editing' : 'Choose a payroll period…'}</option>{PAYROLL_PERIODS.filter((period) => !form.payrollRecords.some((record) => record.periodStart === `${period.value}-01`)).map((period) => <option key={period.value} value={period.value}>{period.label}</option>)}</select><button type="button" className="secondary-button" onClick={addPayrollRecord} disabled={editing || !form.payrollChoice}>Add payroll</button></div>
            {form.payrollRecords.length ? <div className="selected-records">{form.payrollRecords.map((record, index) => <div className="selected-record payroll-record" key={`${record.periodStart}-${index}`}><div className="selected-record-title"><strong>Payroll details</strong><small>{editing ? 'Payroll records are read-only while editing' : 'Monthly payroll'}</small></div><label>Start<input aria-label="Payroll period start" type="date" required disabled={editing} value={record.periodStart} onChange={(event) => updateForm('payrollRecords', form.payrollRecords.map((item, itemIndex) => itemIndex === index ? { ...item, periodStart: event.target.value } : item))} /></label><label>End<input aria-label="Payroll period end" type="date" required disabled={editing} value={record.periodEnd} onChange={(event) => updateForm('payrollRecords', form.payrollRecords.map((item, itemIndex) => itemIndex === index ? { ...item, periodEnd: event.target.value } : item))} /></label><label>Gross<input aria-label="Gross pay" type="number" min="0" step="0.01" disabled={editing} value={record.grossPay} onChange={(event) => updateForm('payrollRecords', form.payrollRecords.map((item, itemIndex) => itemIndex === index ? { ...item, grossPay: Number(event.target.value) } : item))} /></label><label>Deductions<input aria-label="Deductions" type="number" min="0" step="0.01" disabled={editing} value={record.deductions} onChange={(event) => updateForm('payrollRecords', form.payrollRecords.map((item, itemIndex) => itemIndex === index ? { ...item, deductions: Number(event.target.value) } : item))} /></label><button type="button" className="remove-record" aria-label="Remove payroll record" disabled={editing} onClick={() => removePayrollRecord(index)}>×</button></div>)}</div> : <p className="form-hint">No payroll records selected.</p>}
            {error && <div className="form-error">{error}</div>}
          </div>
          <div className="modal-footer"><button type="button" className="secondary-button" disabled={busy} onClick={() => setForm(null)}>Cancel</button><button type="submit" className="primary-button" disabled={busy}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Create employee'}</button></div>
        </form>
      </div>}
    </div>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: ReactNode }) {
  return <label className="field"><span>{label}{required && <em> *</em>}</span>{children}</label>;
}

function Detail({ label, value }: { label: string; value: string }) {
  return <div className="detail-cell"><span>{label}</span><strong>{value}</strong></div>;
}

function money(value?: number) {
  if (value == null || !Number.isFinite(value)) return '—';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
}

export default App;
