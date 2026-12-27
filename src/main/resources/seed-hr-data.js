// Run with: mongosh "mongodb://localhost:27017/company" src/main/resources/seed-hr-data.js
// Seeds sample data for the HR modules: leave, attendance, payroll, expenses,
// performance, loans, goals, documents, lifecycle events, salary history and
// headcount plans. Ids are deterministic so re-running is idempotent.

// Leave requests (leave_types are auto-seeded by the app on startup)
const leaveRequests = [
  { _id: "LR-0001", requestId: "LR-0001", employeeId: "E1002", leaveType: "Casual Leave", startDate: "2026-12-28", endDate: "2026-12-30", reason: "Family function", status: "APPROVED", approverEmployeeId: "E1001", decidedAt: "2026-12-20T10:15:00Z" },
  { _id: "LR-0002", requestId: "LR-0002", employeeId: "E1004", leaveType: "Sick Leave", startDate: "2026-12-29", endDate: "2026-12-29", reason: "Fever", status: "PENDING", approverEmployeeId: null, decidedAt: null },
  { _id: "LR-0003", requestId: "LR-0003", employeeId: "E1005", leaveType: "Earned Leave", startDate: "2027-01-05", endDate: "2027-01-09", reason: "Planned vacation", status: "PENDING", approverEmployeeId: null, decidedAt: null },
  { _id: "LR-0004", requestId: "LR-0004", employeeId: "E1003", leaveType: "Casual Leave", startDate: "2026-11-10", endDate: "2026-11-11", reason: "Personal work", status: "APPROVED", approverEmployeeId: "E1003", decidedAt: "2026-11-05T09:00:00Z" },
  { _id: "LR-0005", requestId: "LR-0005", employeeId: "E1001", leaveType: "Comp-off", startDate: "2026-12-24", endDate: "2026-12-24", reason: "Worked weekend", status: "REJECTED", approverEmployeeId: "E1001", decidedAt: "2026-12-22T14:30:00Z" }
];

// Attendance records for the last two weeks of December 2026
const attendanceRecords = [];
const attendanceStatuses = ["PRESENT", "PRESENT", "PRESENT", "PRESENT", "PRESENT", "REMOTE", "ABSENT", "PRESENT", "PRESENT", "PRESENT", "LEAVE", "PRESENT"];
const employeeIds = ["E1001", "E1002", "E1003", "E1004", "E1005"];
for (let day = 14; day >= 1; day--) {
  const date = new Date(Date.UTC(2026, 11, 26 - day));
  const iso = date.toISOString().slice(0, 10);
  const dayOfWeek = date.getUTCDay();
  employeeIds.forEach((employeeId, index) => {
    const status = dayOfWeek === 0 || dayOfWeek === 6 ? "HOLIDAY" : attendanceStatuses[(day + index) % attendanceStatuses.length];
    const record = {
      _id: `ATT-${employeeId}-${iso}`,
      recordId: `ATT-${employeeId}-${iso}`,
      employeeId,
      date: iso,
      checkIn: status === "PRESENT" || status === "REMOTE" ? "09:0" + ((index + day) % 10) : null,
      checkOut: status === "PRESENT" || status === "REMOTE" ? "18:0" + ((index + day) % 10) : null,
      status,
      notes: status === "REMOTE" ? "Worked from home" : null
    };
    attendanceRecords.push(record);
  });
}

// Expense claims
const expenseClaims = [
  { _id: "EXP-0001", claimId: "EXP-0001", employeeId: "E1002", title: "Client visit travel", category: "Travel", amount: 342.50, expenseDate: "2026-12-10", receiptUrl: "https://example.com/receipts/exp-0001.pdf", status: "PENDING", approverEmployeeId: null, decidedAt: null },
  { _id: "EXP-0002", claimId: "EXP-0002", employeeId: "E1004", title: "Conference ticket", category: "Training", amount: 899.00, expenseDate: "2026-11-28", receiptUrl: null, status: "APPROVED", approverEmployeeId: "E1004", decidedAt: "2026-12-01T11:00:00Z" },
  { _id: "EXP-0003", claimId: "EXP-0003", employeeId: "E1005", title: "Design software license", category: "Software", amount: 129.99, expenseDate: "2026-12-05", receiptUrl: null, status: "APPROVED", approverEmployeeId: "E1005", decidedAt: "2026-12-06T09:30:00Z" },
  { _id: "EXP-0004", claimId: "EXP-0004", employeeId: "E1003", title: "Team lunch", category: "Meals", amount: 186.40, expenseDate: "2026-10-15", receiptUrl: null, status: "REIMBURSED", approverEmployeeId: "E1003", decidedAt: "2026-10-16T10:00:00Z" },
  { _id: "EXP-0005", claimId: "EXP-0005", employeeId: "E1001", title: "Ergonomic chair", category: "Hardware", amount: 450.00, expenseDate: "2026-09-20", receiptUrl: null, status: "REJECTED", approverEmployeeId: "E1001", decidedAt: "2026-09-22T15:00:00Z" }
];

// Pay run for October 2026 plus generated payslips
const payRuns = [
  { _id: "RUN-2026-10", runId: "RUN-2026-10", period: "2026-10", status: "PAID", processedAt: "2026-10-31T18:00:00Z", processedBy: "HR", createdAt: "2026-10-28T09:00:00Z" }
];

const monthlySalary = { E1001: 12083.33, E1002: 9333.33, E1003: 10666.67, E1004: 8750.00, E1005: 9583.33 };
const payslips = employeeIds.map((employeeId) => {
  const gross = monthlySalary[employeeId];
  const tax = Math.round(gross * 0.10 * 100) / 100;
  return {
    _id: `SLIP-RUN-2026-10-${employeeId}`,
    payslipId: `SLIP-RUN-2026-10-${employeeId}`,
    payRunId: "RUN-2026-10",
    employeeId,
    period: "2026-10",
    earnings: [{ label: "Base Salary", amount: gross }],
    deductions: [{ label: "Income Tax (10%)", amount: tax }],
    grossPay: gross,
    totalDeductions: tax,
    netPay: Math.round((gross - tax) * 100) / 100,
    status: "PAID"
  };
});

// Review cycle and performance reviews
const reviewCycles = [
  { _id: "CYC-H1-2026", cycleId: "CYC-H1-2026", name: "H1 2026 Review", periodStart: "2026-01-01", periodEnd: "2026-06-30", status: "CLOSED" },
  { _id: "CYC-H2-2026", cycleId: "CYC-H2-2026", name: "H2 2026 Review", periodStart: "2026-07-01", periodEnd: "2026-12-31", status: "ACTIVE" }
];

const performanceReviews = [
  { _id: "REV-0001", reviewId: "REV-0001", cycleId: "CYC-H1-2026", employeeId: "E1002", reviewerEmployeeId: "E1001", rating: 4, strengths: "Strong delivery on Customer Platform", improvements: "Needs more design input upfront", status: "SUBMITTED", submittedAt: "2026-07-05T10:00:00Z" },
  { _id: "REV-0002", reviewId: "REV-0002", cycleId: "CYC-H1-2026", employeeId: "E1003", reviewerEmployeeId: "E1003", rating: 5, strengths: "Accurate forecasting", improvements: "Cross-team communication", status: "ACKNOWLEDGED", submittedAt: "2026-07-04T09:00:00Z" },
  { _id: "REV-0003", reviewId: "REV-0003", cycleId: "CYC-H2-2026", employeeId: "E1004", reviewerEmployeeId: "E1004", rating: 3, strengths: "Good analytics", improvements: "Stakeholder presentations", status: "DRAFT", submittedAt: null },
  { _id: "REV-0004", reviewId: "REV-0004", cycleId: "CYC-H2-2026", employeeId: "E1005", reviewerEmployeeId: "E1005", rating: null, strengths: null, improvements: null, status: "DRAFT", submittedAt: null }
];

// Employee loans
const employeeLoans = [
  { _id: "LOAN-0001", loanId: "LOAN-0001", employeeId: "E1002", title: "Emergency medical advance", principal: 5000, interestRate: 0, tenureMonths: 10, startDate: "2026-09-01", repaidAmount: 2000, status: "ACTIVE" },
  { _id: "LOAN-0002", loanId: "LOAN-0002", employeeId: "E1005", title: "Education loan", principal: 12000, interestRate: 5, tenureMonths: 24, startDate: "2026-06-15", repaidAmount: 12000, status: "CLOSED" }
];

// Goals / OKRs
const goals = [
  { _id: "GOAL-0001", goalId: "GOAL-0001", employeeId: "E1001", title: "Deliver Q4 platform migration", description: "Complete migration of legacy services", targetDate: "2026-12-31", progress: 75, status: "IN_PROGRESS" },
  { _id: "GOAL-0002", goalId: "GOAL-0002", employeeId: "E1002", title: "Ship inventory insights dashboard", description: "Analytics dashboard for warehouse team", targetDate: "2026-11-30", progress: 100, status: "COMPLETED" },
  { _id: "GOAL-0003", goalId: "GOAL-0003", employeeId: "E1004", title: "Reduce report generation time by 50%", description: "Optimize ETL pipelines", targetDate: "2027-03-31", progress: 20, status: "IN_PROGRESS" },
  { _id: "GOAL-0004", goalId: "GOAL-0004", employeeId: "E1005", title: "Redesign onboarding flow", description: "Improve new-hire activation metrics", targetDate: "2027-01-31", progress: 0, status: "NOT_STARTED" }
];

// Employee documents (metadata only)
const employeeDocuments = [
  { _id: "DOC-0001", documentId: "DOC-0001", employeeId: "E1001", title: "Employment contract", category: "Contract", fileName: "ava-morgan-contract.pdf", fileUrl: "https://example.com/docs/ava-morgan-contract.pdf", expiryDate: null, uploadedAt: "2018-06-01T09:00:00Z" },
  { _id: "DOC-0002", documentId: "DOC-0002", employeeId: "E1002", title: "Passport copy", category: "ID Document", fileName: "noah-patel-passport.pdf", fileUrl: "https://example.com/docs/noah-patel-passport.pdf", expiryDate: "2031-04-12", uploadedAt: "2021-03-10T09:00:00Z" },
  { _id: "DOC-0003", documentId: "DOC-0003", employeeId: "E1003", title: "InfoSec certification", category: "Certificate", fileName: "mia-chen-infosec.pdf", fileUrl: "https://example.com/docs/mia-chen-infosec.pdf", expiryDate: "2027-08-01", uploadedAt: "2025-08-01T09:00:00Z" },
  { _id: "DOC-0004", documentId: "DOC-0004", employeeId: "E1005", title: "Remote work policy acknowledgment", category: "Policy", fileName: "sofia-reyes-policy.pdf", fileUrl: null, expiryDate: null, uploadedAt: "2026-01-15T09:00:00Z" }
];

// Lifecycle events
const employeeEvents = [
  { _id: "EVT-0001", eventId: "EVT-0001", employeeId: "E1002", type: "PROMOTION", effectiveDate: "2025-07-01", fromValue: "Junior Engineer", toValue: "Software Engineer", notes: "Annual promotion cycle", createdAt: "2025-06-20T10:00:00Z" },
  { _id: "EVT-0002", eventId: "EVT-0002", employeeId: "E1004", type: "TRANSFER", effectiveDate: "2026-02-01", fromValue: "D20", toValue: "D30", notes: "Moved to Product analytics team", createdAt: "2026-01-20T10:00:00Z" },
  { _id: "EVT-0003", eventId: "EVT-0003", employeeId: "E1005", type: "REHIRE", effectiveDate: "2023-05-22", fromValue: null, toValue: "UX Designer", notes: "Rejoined after internship", createdAt: "2023-05-01T10:00:00Z" }
];

// Salary history
const salaryHistory = [
  { _id: "SAL-0001", historyId: "SAL-0001", employeeId: "E1002", previousSalary: 95000, newSalary: 112000, changeType: "PROMOTION", effectiveDate: "2025-07-01", reason: "Promotion to Software Engineer", changedBy: "HR", createdAt: "2025-06-20T10:00:00Z" },
  { _id: "SAL-0002", historyId: "SAL-0002", employeeId: "E1001", previousSalary: 135000, newSalary: 145000, changeType: "INCREMENT", effectiveDate: "2026-01-01", reason: "Annual merit increase", changedBy: "HR", createdAt: "2025-12-15T10:00:00Z" },
  { _id: "SAL-0003", historyId: "SAL-0003", employeeId: "E1004", previousSalary: 98000, newSalary: 105000, changeType: "ADJUSTMENT", effectiveDate: "2026-02-01", reason: "Market adjustment on team transfer", changedBy: "HR", createdAt: "2026-01-20T10:00:00Z" }
];

// Headcount plans
const headcountPlans = [
  { _id: "HC-2026-D10", planId: "HC-2026-D10", departmentId: "D10", fiscalYear: 2026, budgetedHeadcount: 8, notes: "Platform team growth" },
  { _id: "HC-2026-D20", planId: "HC-2026-D20", departmentId: "D20", fiscalYear: 2026, budgetedHeadcount: 5, notes: null },
  { _id: "HC-2026-D30", planId: "HC-2026-D30", departmentId: "D30", fiscalYear: 2026, budgetedHeadcount: 6, notes: "New analytics pod" },
  { _id: "HC-2026-D40", planId: "HC-2026-D40", departmentId: "D40", fiscalYear: 2026, budgetedHeadcount: 4, notes: null },
  { _id: "HC-2027-D10", planId: "HC-2027-D10", departmentId: "D10", fiscalYear: 2027, budgetedHeadcount: 10, notes: "Hiring plan approved" }
];

function upsertDocuments(collectionName, documents) {
  const collection = db.getCollection(collectionName);
  documents.forEach((document) => {
    collection.replaceOne({ _id: document._id }, document, { upsert: true });
  });
}

upsertDocuments("leave_requests", leaveRequests);
upsertDocuments("attendance_records", attendanceRecords);
upsertDocuments("expense_claims", expenseClaims);
upsertDocuments("pay_runs", payRuns);
upsertDocuments("payslips", payslips);
upsertDocuments("review_cycles", reviewCycles);
upsertDocuments("performance_reviews", performanceReviews);
upsertDocuments("employee_loans", employeeLoans);
upsertDocuments("goals", goals);
upsertDocuments("employee_documents", employeeDocuments);
upsertDocuments("employee_events", employeeEvents);
upsertDocuments("salary_history", salaryHistory);
upsertDocuments("headcount_plans", headcountPlans);

print(`Seeded HR module data into the ${db.getName()} database (${attendanceRecords.length} attendance records).`);
