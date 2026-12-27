// Run with: mongosh <connection-string> src/main/resources/seed-company.js
// Employees store address, department, skills, projects and payrollRecords as
// embedded documents. LocalDate values are ISO date-only strings; payroll
// BigDecimal values use Decimal128. Person is a separate POJO with no modeled
// relationship to Employee, so its sample records are seeded independently.

// Drop collections left over from the previous normalized schema.
["addresses", "skills", "projects", "payrollRecords"].forEach((name) => db.getCollection(name).drop());

const departments = [
  { _id: "D10", departmentId: "D10", name: "Engineering", managerEmployeeId: "E1001" },
  { _id: "D20", departmentId: "D20", name: "Finance", managerEmployeeId: "E1003" },
  { _id: "D30", departmentId: "D30", name: "Product", managerEmployeeId: "E1004" },
  { _id: "D40", departmentId: "D40", name: "Design", managerEmployeeId: "E1005" }
];

const employees = [
  {
    _id: "E1001",
    employeeId: "E1001",
    firstName: "Ava",
    lastName: "Morgan",
    birthDate: "1988-04-12",
    address: { street: "120 Pine Street", city: "Seattle", state: "WA", postalCode: "98101", country: "USA" },
    department: { departmentId: "D10", name: "Engineering", managerEmployeeId: "E1001" },
    jobTitle: "Engineering Manager",
    salary: 145000.00,
    active: true,
    skills: [
      { name: "Java", proficiencyLevel: 5 },
      { name: "MongoDB", proficiencyLevel: 4 }
    ],
    projects: [
      { projectId: "P100", name: "Customer Platform", startDate: "2025-01-15", endDate: "2025-12-31" }
    ],
    payrollRecords: [
      { periodStart: "2026-10-01", periodEnd: "2026-10-31", grossPay: NumberDecimal("12083.33"), deductions: NumberDecimal("3020.83") }
    ],
    hireDate: "2018-06-04"
  },
  {
    _id: "E1002",
    employeeId: "E1002",
    firstName: "Noah",
    lastName: "Patel",
    birthDate: "1994-09-23",
    address: { street: "45 Cedar Avenue", city: "Portland", state: "OR", postalCode: "97201", country: "USA" },
    department: { departmentId: "D10", name: "Engineering", managerEmployeeId: "E1001" },
    jobTitle: "Software Engineer",
    salary: 112000.00,
    active: true,
    skills: [
      { name: "Java", proficiencyLevel: 4 },
      { name: "SQL", proficiencyLevel: 3 }
    ],
    projects: [
      { projectId: "P100", name: "Customer Platform", startDate: "2025-01-15", endDate: "2025-12-31" }
    ],
    payrollRecords: [
      { periodStart: "2026-10-01", periodEnd: "2026-10-31", grossPay: NumberDecimal("9333.33"), deductions: NumberDecimal("2333.33") }
    ],
    hireDate: "2021-03-15"
  },
  {
    _id: "E1003",
    employeeId: "E1003",
    firstName: "Mia",
    lastName: "Chen",
    birthDate: "1990-02-08",
    address: { street: "780 Market Street", city: "San Francisco", state: "CA", postalCode: "94103", country: "USA" },
    department: { departmentId: "D20", name: "Finance", managerEmployeeId: "E1003" },
    jobTitle: "Finance Manager",
    salary: 128000.00,
    active: true,
    skills: [
      { name: "Financial Analysis", proficiencyLevel: 5 },
      { name: "Excel", proficiencyLevel: 4 }
    ],
    projects: [],
    payrollRecords: [
      { periodStart: "2026-10-01", periodEnd: "2026-10-31", grossPay: NumberDecimal("10666.67"), deductions: NumberDecimal("2666.67") }
    ],
    hireDate: "2019-11-01"
  },
  {
    _id: "E1004",
    employeeId: "E1004",
    firstName: "Elliot",
    lastName: "Park",
    birthDate: "1992-07-19",
    address: { street: "210 Lakeview Drive", city: "Denver", state: "CO", postalCode: "80202", country: "USA" },
    department: { departmentId: "D30", name: "Product", managerEmployeeId: "E1004" },
    jobTitle: "Product Analyst",
    salary: 105000.00,
    active: true,
    skills: [
      { name: "Python", proficiencyLevel: 4 },
      { name: "Product Analytics", proficiencyLevel: 5 }
    ],
    projects: [
      { projectId: "P200", name: "Inventory Insights", startDate: "2026-02-01", endDate: "2026-11-30" }
    ],
    payrollRecords: [
      { periodStart: "2026-10-01", periodEnd: "2026-10-31", grossPay: NumberDecimal("8750.00"), deductions: NumberDecimal("2187.50") }
    ],
    hireDate: "2022-08-08"
  },
  {
    _id: "E1005",
    employeeId: "E1005",
    firstName: "Sofia",
    lastName: "Reyes",
    birthDate: "1996-01-30",
    address: { street: "88 King Street", city: "Austin", state: "TX", postalCode: "78701", country: "USA" },
    department: { departmentId: "D40", name: "Design", managerEmployeeId: "E1005" },
    jobTitle: "UX Designer",
    salary: 115000.00,
    active: true,
    skills: [
      { name: "UX Design", proficiencyLevel: 5 },
      { name: "Figma", proficiencyLevel: 4 }
    ],
    projects: [
      { projectId: "P300", name: "Mobile Experience", startDate: "2026-03-01", endDate: "2026-12-15" }
    ],
    payrollRecords: [
      { periodStart: "2026-10-01", periodEnd: "2026-10-31", grossPay: NumberDecimal("9583.33"), deductions: NumberDecimal("2395.83") }
    ],
    hireDate: "2023-05-22"
  }
];

const people = [
  { _id: "PERSON-AVA", name: "Ava", age: 28, city: "Seattle", department: "Unassigned", salary: 0.0, active: true, skills: [] },
  { _id: "PERSON-NOAH", name: "Noah", age: 17, city: "Portland", department: "Unassigned", salary: 0.0, active: true, skills: [] },
  { _id: "PERSON-MIA", name: "Mia", age: 35, city: "Seattle", department: "Unassigned", salary: 0.0, active: true, skills: [] },
  { _id: "PERSON-LIAM", name: "Liam", age: 17, city: "Portland", department: "Unassigned", salary: 0.0, active: true, skills: [] },
  { _id: "PERSON-ELLIOT", name: "Elliot", age: 34, city: "Denver", department: "Unassigned", salary: 0.0, active: true, skills: [] },
  { _id: "PERSON-SOFIA", name: "Sofia", age: 30, city: "Austin", department: "Unassigned", salary: 0.0, active: true, skills: [] }
];

function upsertDocuments(collectionName, documents) {
  const collection = db.getCollection(collectionName);
  documents.forEach((document) => {
    collection.replaceOne({ _id: document._id }, document, { upsert: true });
  });
}

upsertDocuments("departments", departments);
upsertDocuments("employees", employees);
upsertDocuments("people", people);

print(`Seeded POJO data into the ${db.getName()} database.`);
