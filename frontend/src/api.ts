import type { Employee, EmployeePayload } from './types';

const EMPLOYEES_URL = '/api/employees';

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
    try {
      const body = await response.json() as { message?: string };
      if (body.message) message = body.message;
    } catch {
      // Keep the HTTP status as the fallback message.
    }
    throw new Error(message);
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
