import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { crudApi, type Row } from '../api';
import type { Employee } from '../types';

export interface FieldConfig {
  key: string;
  label: string;
  type?: 'text' | 'number' | 'date' | 'time' | 'textarea' | 'select' | 'checkbox' | 'employee';
  options?: { value: string; label: string }[];
  required?: boolean;
  readOnly?: boolean;
  placeholder?: string;
}

export interface ColumnConfig {
  key: string;
  label: string;
  render?: (row: Row) => ReactNode;
}

export interface FilterConfig {
  key: string;
  label: string;
  type?: 'select' | 'date';
  options?: { value: string; label: string }[];
}

interface CrudPageProps {
  title: string;
  subtitle?: string;
  endpoint: string;
  idKey: string;
  columns: ColumnConfig[];
  fields?: FieldConfig[];
  defaultValues?: Record<string, unknown>;
  employees?: Employee[];
  rowActions?: (row: Row, reload: () => void) => ReactNode;
  toolbar?: ReactNode;
  filters?: FilterConfig[];
  sortKey?: string;
  sortDirection?: 'asc' | 'desc';
  searchable?: boolean;
  searchKeys?: string[];
  searchPlaceholder?: string;
  readOnly?: boolean;
}

function getPath(row: Row, path: string): unknown {
  return path.split('.').reduce<unknown>((acc, part) => {
    if (acc && typeof acc === 'object') return (acc as Row)[part];
    return undefined;
  }, row);
}

function formatValue(value: unknown): string {
  if (value == null || value === '') return '—';
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

export function CrudPage({ title, subtitle, endpoint, idKey, columns, fields = [], defaultValues = {}, employees = [], rowActions, toolbar, filters = [], sortKey, sortDirection = 'asc', searchable = false, searchKeys = [], searchPlaceholder = 'Search…', readOnly = false }: CrudPageProps) {
  const api = crudApi(endpoint);
  const [rows, setRows] = useState<Row[]>([]);
  const [filterValues, setFilterValues] = useState<Record<string, string>>({});
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [editing, setEditing] = useState<Row | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const reload = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setRows(await api.list());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not load records.');
    } finally {
      setLoading(false);
    }
  }, [endpoint]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { void reload(); }, [reload]);

  function openCreate() {
    setEditing(null);
    setForm(Object.fromEntries(Object.entries(defaultValues).map(([key, value]) => [key, value == null ? '' : String(value)])));
    setError('');
    setFormOpen(true);
  }

  function openEdit(row: Row) {
    setEditing(row);
    const values: Record<string, string> = {};
    for (const field of fields) {
      const value = getPath(row, field.key);
      values[field.key] = value == null ? '' : String(value);
    }
    setForm(values);
    setFormOpen(true);
  }

  function fieldOptions(field: FieldConfig) {
    if (field.type === 'employee') {
      return employees.map((employee) => ({
        value: employee.employeeId,
        label: `${employee.employeeId} · ${employee.firstName} ${employee.lastName}`,
      }));
    }
    return field.options || [];
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const payload: Row = {};
      for (const field of fields) {
        const raw = form[field.key];
        if (field.type === 'checkbox') {
          payload[field.key] = raw === 'true' || raw === 'on';
        } else if (raw !== undefined && raw !== '') {
          payload[field.key] = raw;
        }
      }
      if (editing) {
        await api.update(String(editing[idKey]), payload);
        setNotice('Record updated.');
      } else {
        await api.create(payload);
        setNotice('Record created.');
      }
      setFormOpen(false);
      await reload();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not save record.');
    } finally {
      setBusy(false);
    }
  }

  async function remove(row: Row) {
    const label = columns.slice(1, 3).map((column) => formatValue(getPath(row, column.key))).filter((v) => v !== '—').join(' ');
    if (!window.confirm(`Delete ${label || 'this record'}?`)) return;
    setError('');
    try {
      await api.remove(String(row[idKey]));
      setNotice('Record deleted.');
      await reload();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not delete record.');
    }
  }

  function employeeSearchText(row: Row): string {
    const employeeId = row.employeeId;
    if (employeeId == null) return '';
    const employee = employees.find((e) => e.employeeId === employeeId);
    return employee ? `${employee.firstName} ${employee.lastName} ${employee.employeeId}` : String(employeeId);
  }

  const query = search.trim().toLowerCase();
  const visibleRows = rows
    .filter((row) => filters.every((filter) => !filterValues[filter.key] || String(getPath(row, filter.key) ?? '') === filterValues[filter.key]))
    .filter((row) => {
      if (!query) return true;
      const haystack = (searchKeys.length > 0 ? searchKeys.map((key) => String(getPath(row, key) ?? '')) : [JSON.stringify(row)])
        .concat(employeeSearchText(row))
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    })
    .sort((a, b) => {
      if (!sortKey) return 0;
      const av = getPath(a, sortKey);
      const bv = getPath(b, sortKey);
      const cmp = typeof av === 'number' && typeof bv === 'number' ? av - bv : String(av ?? '').localeCompare(String(bv ?? ''));
      return sortDirection === 'desc' ? -cmp : cmp;
    });

  return (
    <div>
      <div className="page-heading"><div><div className="eyebrow">HR MODULE</div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>
        <div className="heading-actions">{toolbar}{!readOnly && fields.length > 0 && <button className="primary-button" onClick={openCreate}><span>＋</span> Add</button>}</div>
      </div>
      {error && !formOpen && <div className="alert alert-error"><span>!</span><div><strong>Request failed</strong><p>{error}</p></div><button onClick={() => setError('')}>×</button></div>}
      {notice && <div className="alert alert-success"><span>✓</span>{notice}<button onClick={() => setNotice('')}>×</button></div>}

      <section className="panel">
        <div className="panel-header"><div><h2>{title}</h2><p>{visibleRows.length} of {rows.length} records</p></div>
          <button className="text-button" onClick={() => void reload()}>Refresh ↻</button></div>
        {(filters.length > 0 || searchable) && <div className="table-filters">
          {searchable && <input className="filter-search" type="search" placeholder={searchPlaceholder} value={search} onChange={(event) => setSearch(event.target.value)} />}
          {filters.map((filter) => <label key={filter.key} className="filter-field"><span>{filter.label}</span>
            {filter.type === 'date' ?
              <input type="date" value={filterValues[filter.key] || ''} onChange={(event) => setFilterValues((current) => ({ ...current, [filter.key]: event.target.value }))} /> :
              <select value={filterValues[filter.key] || ''} onChange={(event) => setFilterValues((current) => ({ ...current, [filter.key]: event.target.value }))}>
                <option value="">All</option>
                {(filter.options || []).map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>}
          </label>)}
          {Object.values(filterValues).some(Boolean) && <button className="text-button" onClick={() => setFilterValues({})}>Clear filters</button>}
        </div>}
        {loading ? <div className="empty-state"><div className="loader" />Loading…</div> : visibleRows.length === 0 ?
          <div className="empty-state"><div className="empty-icon">▦</div><strong>No records yet</strong><span>Add a record to get started.</span></div> :
          <div className="table-wrap"><table className="data-table">
            <thead><tr>{columns.map((column) => <th key={column.key}>{column.label}</th>)}
              {!readOnly && fields.length > 0 && <th className="col-actions">Actions</th>}
              {rowActions && <th className="col-actions">Workflow</th>}
            </tr></thead>
            <tbody>{visibleRows.map((row, index) => <tr key={String(row[idKey] ?? index)}>
              {columns.map((column) => <td key={column.key}>{column.render ? column.render(row) : formatValue(getPath(row, column.key))}</td>)}
              {!readOnly && fields.length > 0 && <td className="col-actions">
                <button className="row-action" onClick={() => openEdit(row)}>Edit</button>
                <button className="row-action danger" onClick={() => void remove(row)}>Delete</button>
              </td>}
              {rowActions && <td className="col-actions">{rowActions(row, () => void reload())}</td>}
            </tr>)}</tbody>
          </table></div>}
      </section>

      {formOpen && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !busy) setFormOpen(false); }}>
        <form className="employee-modal" onSubmit={(event) => void submit(event)}>
          <div className="modal-header"><div><div className="eyebrow">RECORD</div><h2>{editing ? 'Edit record' : 'Add record'}</h2></div><button type="button" className="close-button" onClick={() => setFormOpen(false)}>×</button></div>
          <div className="modal-body">
            <div className="form-grid">{fields.map((field) => <FieldRow key={field.key} field={field} value={form[field.key] || ''}
              options={fieldOptions(field)} disabled={Boolean(editing && field.readOnly)}
              onChange={(value) => setForm((current) => ({ ...current, [field.key]: value }))} />)}</div>
            {error && <div className="form-error">{error}</div>}
          </div>
          <div className="modal-footer"><button type="button" className="secondary-button" disabled={busy} onClick={() => setFormOpen(false)}>Cancel</button><button type="submit" className="primary-button" disabled={busy}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Create'}</button></div>
        </form>
      </div>}
    </div>
  );
}

function FieldRow({ field, value, options, disabled, onChange }: { field: FieldConfig; value: string; options: { value: string; label: string }[]; disabled: boolean; onChange: (value: string) => void }) {
  const wide = field.type === 'textarea';
  return <label className={`field ${wide ? 'field-wide' : ''}`}><span>{field.label}{field.required && <em> *</em>}</span>
    {field.type === 'select' || field.type === 'employee' ?
      <select value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)}>
        <option value="">Select…</option>
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select> :
    field.type === 'textarea' ?
      <textarea rows={3} value={value} disabled={disabled} placeholder={field.placeholder} onChange={(event) => onChange(event.target.value)} /> :
    field.type === 'checkbox' ?
      <input type="checkbox" checked={value === 'true'} disabled={disabled} onChange={(event) => onChange(String(event.target.checked))} /> :
      <input type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : field.type === 'time' ? 'time' : 'text'}
        step={field.type === 'number' ? 'any' : undefined}
        value={value} disabled={disabled} required={field.required} placeholder={field.placeholder}
        onChange={(event) => onChange(event.target.value)} />}
  </label>;
}
