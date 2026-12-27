import type { Department, Employee, EmployeePayload } from './types';

const EMPLOYEES_URL = '/api/employees';
const DEPARTMENTS_URL = '/api/departments';

export class ApiError extends Error {
  fields?: Record<string, string>;

  constructor(message: string, fields?: Record<string, string>) {
    super(message);
    this.fields = fields;
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
  });

  if (!response.ok) {
    let message = `${response.status} ${response.statusText}`;
    let fields: Record<string, string> | undefined;
    try {
      const body = await response.json() as { message?: string; fields?: Record<string, string> };
      if (body.message) message = body.message;
      fields = body.fields;
    } catch {
      // Keep the HTTP status as the fallback message.
    }
    throw new ApiError(message, fields);
  }

  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export const employeeApi = {
  list: () => request<Employee[]>(EMPLOYEES_URL),
  get: (id: string) => request<Employee>(`${EMPLOYEES_URL}/${encodeURIComponent(id)}`),
  create: (employee: EmployeePayload) => request<Employee>(EMPLOYEES_URL, {
    method: 'POST',
    body: JSON.stringify(employee),
  }),
  update: (id: string, employee: EmployeePayload) => request<Employee>(`${EMPLOYEES_URL}/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(employee),
  }),
  remove: (id: string) => request<void>(`${EMPLOYEES_URL}/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  }),
};

export const departmentApi = {
  list: () => request<Department[]>(DEPARTMENTS_URL),
};
