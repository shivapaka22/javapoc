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
} from '../addressApi';
import { employeeApi } from '../api';
import type { Department, Employee, EmployeePayload, PayrollRecord, Project, Skill } from '../types';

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

interface EmployeeFormState {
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

const blankForm = (): EmployeeFormState => ({
  employeeId: '', firstName: '', lastName: '', birthDate: '', hireDate: '', jobTitle: '', salary: '0', active: true,
  address: { street: '', city: '', state: '', postalCode: '', country: '' },
  department: { departmentId: '', name: '', managerEmployeeId: '' },
  skills: [], projects: [], payrollRecords: [], skillChoice: '', projectChoice: '', payrollChoice: '',
});

function formFromEmployee(employee: Employee): EmployeeFormState {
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

function toPayload(form: EmployeeFormState): EmployeePayload {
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

interface EmployeeFormProps {
  employee: Employee | null;
  departments: Department[];
  employees: Employee[];
  onClose: () => void;
  onSaved: (employee: Employee) => void;
}

export function EmployeeForm({ employee, departments, employees, onClose, onSaved }: EmployeeFormProps) {
  const editing = employee !== null;
  const [form, setForm] = useState<EmployeeFormState>(() => employee ? formFromEmployee(employee) : blankForm());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [countries, setCountries] = useState<CountryOption[]>([]);
  const [states, setStates] = useState<StateOption[]>([]);
  const [cities, setCities] = useState<string[]>([]);
  const [postalCodes, setPostalCodes] = useState<string[]>([]);
  const [addressStatus, setAddressStatus] = useState('');

  const departmentOptions = useMemo(() => {
    const options = new Map<string, Department>();
    for (const department of departments) {
      options.set(department.departmentId, { ...department });
    }
    for (const person of employees) {
      const department = person.department;
      if (department?.departmentId && !options.has(department.departmentId)) {
        options.set(department.departmentId, {
          departmentId: department.departmentId,
          name: department.name || '',
          managerEmployeeId: department.managerEmployeeId || '',
        });
      }
    }
    const current = form.department;
    if (current?.departmentId && !options.has(current.departmentId)) {
      options.set(current.departmentId, {
        departmentId: current.departmentId,
        name: current.name || '',
        managerEmployeeId: current.managerEmployeeId || '',
      });
    }
    return [...options.values()].sort((left, right) => left.departmentId.localeCompare(right.departmentId));
  }, [departments, employees, form.department]);

  const jobTitleOptions = useMemo(() => {
    const titles = new Set(JOB_TITLES);
    for (const person of employees) {
      if (person.jobTitle) titles.add(person.jobTitle);
    }
    if (form.jobTitle) titles.add(form.jobTitle);
    return [...titles].sort((left, right) => left.localeCompare(right));
  }, [employees, form.jobTitle]);

  const managerOptions = useMemo(() => {
    const options = employees.map((person) => ({
      id: person.employeeId,
      label: `${person.employeeId} · ${person.firstName} ${person.lastName}`,
    }));
    const currentManager = form.department.managerEmployeeId;
    if (currentManager && !options.some((option) => option.id === currentManager)) {
      options.push({ id: currentManager, label: currentManager });
    }
    return options.sort((left, right) => left.id.localeCompare(right.id));
  }, [employees, form.department.managerEmployeeId]);

  const stateOptions = useMemo(() => {
    const names = states.map((state) => state.name);
    const current = form.address.state;
    if (current && !names.includes(current)) return [current, ...names];
    return names;
  }, [states, form.address.state]);

  const cityOptions = useMemo(() => {
    const current = form.address.city;
    if (current && !cities.includes(current)) return [current, ...cities];
    return cities;
  }, [cities, form.address.city]);

  const postalOptions = useMemo(() => {
    const current = form.address.postalCode;
    if (current && !postalCodes.includes(current)) return [current, ...postalCodes];
    return postalCodes;
  }, [postalCodes, form.address.postalCode]);

  useEffect(() => {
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
  }, []);

  useEffect(() => {
    const country = form.address.country || '';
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
  }, [form.address.country]);

  useEffect(() => {
    const country = form.address.country || '';
    const state = form.address.state || '';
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
  }, [form.address.country, form.address.state, states]);

  useEffect(() => {
    const country = countries.find((item) => item.name === form.address.country);
    const state = states.find((item) => item.name === form.address.state);
    const city = form.address.city || '';
    if (!country || !state?.stateCode || !city) {
      setPostalCodes([]);
      return;
    }
    let cancelled = false;
    fetchPostalCodes(country.iso2, state.stateCode, city)
      .then((result) => { if (!cancelled) setPostalCodes(result); })
      .catch(() => { if (!cancelled) setPostalCodes([]); });
    return () => { cancelled = true; };
  }, [countries, states, form.address.country, form.address.state, form.address.city]);

  function updateForm<K extends keyof EmployeeFormState>(key: K, value: EmployeeFormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function updateAddress(key: keyof EmployeeFormState['address'], value: string) {
    setForm((current) => ({ ...current, address: { ...current.address, [key]: value } }));
  }

  function updateDepartment(key: keyof EmployeeFormState['department'], value: string) {
    setForm((current) => ({ ...current, department: { ...current.department, [key]: value } }));
  }

  function selectDepartment(departmentId: string) {
    const match = departmentOptions.find((department) => department.departmentId === departmentId);
    setForm((current) => ({
      ...current,
      department: {
        departmentId,
        name: match?.name || '',
        managerEmployeeId: match?.managerEmployeeId || current.department.managerEmployeeId,
      },
    }));
  }

  function selectCountry(country: string) {
    setStates([]);
    setCities([]);
    setPostalCodes([]);
    setAddressStatus('');
    setForm((current) => ({
      ...current,
      address: { ...current.address, country, state: '', city: '', postalCode: '' },
    }));
  }

  function selectState(state: string) {
    setCities([]);
    setPostalCodes([]);
    setAddressStatus('');
    setForm((current) => ({
      ...current,
      address: { ...current.address, state, city: '', postalCode: '' },
    }));
  }

  function selectCity(city: string) {
    setPostalCodes([]);
    setForm((current) => ({
      ...current,
      address: { ...current.address, city, postalCode: '' },
    }));
  }

  function addSkill() {
    if (!form.skillChoice) return;
    if (form.skills.some((skill) => skill.name === form.skillChoice)) {
      setError('That skill is already selected.');
      return;
    }
    updateForm('skills', [...form.skills, { name: form.skillChoice, proficiencyLevel: 3 }]);
    updateForm('skillChoice', '');
    setError('');
  }

  function addProject() {
    if (!form.projectChoice) return;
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
    if (!form.payrollChoice) return;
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
    updateForm('skills', form.skills.filter((_, itemIndex) => itemIndex !== index));
  }

  function removeProject(projectId: string) {
    updateForm('projects', form.projects.filter((project) => project.projectId !== projectId));
  }

  function removePayrollRecord(index: number) {
    updateForm('payrollRecords', form.payrollRecords.filter((_, itemIndex) => itemIndex !== index));
  }

  async function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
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
      onSaved(saved);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not save employee.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !busy) onClose(); }}>
      <form className="employee-modal" onSubmit={(event) => void submitForm(event)}>
        <div className="modal-header"><div><div className="eyebrow">EMPLOYEE RECORD</div><h2>{editing ? 'Edit employee' : 'Add employee'}</h2></div><button type="button" className="close-button" onClick={onClose}>×</button></div>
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
            <Field label="Department ID"><select aria-label="Department ID" value={form.department.departmentId} onChange={(event) => selectDepartment(event.target.value)}><option value="">Select a department…</option>{departmentOptions.map((department) => <option key={department.departmentId} value={department.departmentId}>{department.departmentId} · {department.name}</option>)}</select></Field>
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
        <div className="modal-footer"><button type="button" className="secondary-button" disabled={busy} onClick={onClose}>Cancel</button><button type="submit" className="primary-button" disabled={busy}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Create employee'}</button></div>
      </form>
    </div>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: ReactNode }) {
  return <label className="field"><span>{label}{required && <em> *</em>}</span>{children}</label>;
}
