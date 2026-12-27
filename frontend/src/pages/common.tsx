import type { ReactNode } from 'react';
import type { Row } from '../api';
import type { Employee } from '../types';

export function statusBadge(status: unknown): ReactNode {
  const value = status == null ? '' : String(status);
  const normalized = value.toLowerCase().replace(/_/g, '-');
  const positive = ['approved', 'active', 'present', 'paid', 'completed', 'processed', 'submitted', 'acknowledged'];
  const negative = ['rejected', 'absent', 'defaulted', 'cancelled', 'terminated'];
  const pending = ['pending', 'draft', 'generated', 'in-progress', 'in_progress', 'not-started', 'not_started', 'at-risk', 'at_risk'];
  const cls = positive.includes(normalized) ? 'is-active'
    : negative.includes(normalized) ? 'is-inactive'
    : pending.includes(normalized) ? 'is-pending' : 'is-neutral';
  return <span className={`status-pill ${cls}`}><i />{value || '—'}</span>;
}

export function employeeName(employees: Employee[]) {
  const names = new Map(employees.map((employee) => [employee.employeeId, `${employee.firstName} ${employee.lastName}`]));
  return (row: Row, key = 'employeeId'): ReactNode => {
    const id = row[key];
    return id == null ? '—' : `${String(id)} · ${names.get(String(id)) || ''}`.trim();
  };
}

export function money(value: unknown): string {
  const num = typeof value === 'number' ? value : Number(value);
  if (value == null || !Number.isFinite(num)) return '—';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(num);
}
