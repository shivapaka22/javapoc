export interface Address {
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface Department {
  departmentId: string;
  name: string;
  managerEmployeeId: string;
}

export interface Skill {
  name: string;
  proficiencyLevel: number;
}

export interface Project {
  projectId: string;
  name: string;
  startDate: string | null;
  endDate: string | null;
}

export interface PayrollRecord {
  periodStart: string | null;
  periodEnd: string | null;
  grossPay: number;
  deductions: number;
  netPay?: number;
}

export interface Employee {
  employeeId: string;
  firstName: string;
  lastName: string;
  birthDate: string | null;
  address: Address | null;
  department: Department | null;
  jobTitle: string;
  salary: number;
  active: boolean;
  skills: Skill[];
  projects: Project[];
  payrollRecords: PayrollRecord[];
  hireDate: string | null;
}

export type EmployeePayload = Omit<Employee, 'payrollRecords'> & {
  payrollRecords: Omit<PayrollRecord, 'netPay'>[];
};
