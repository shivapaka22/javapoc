package com.sp.api;

import com.sp.document.ExpenseClaim;
import com.sp.document.Goal;
import com.sp.document.HeadcountPlan;
import com.sp.document.LeaveRequest;
import com.sp.dto.Employee;
import com.sp.document.EmployeeLoan;
import com.sp.repository.EmployeeRepository;
import com.sp.repository.ExpenseClaimRepository;
import com.sp.repository.GoalRepository;
import com.sp.repository.HeadcountPlanRepository;
import com.sp.repository.LeaveRequestRepository;
import com.sp.repository.EmployeeLoanRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
public class ReportController {
    private final EmployeeRepository employeeRepository;
    private final HeadcountPlanRepository headcountPlanRepository;
    private final LeaveRequestRepository leaveRequestRepository;
    private final ExpenseClaimRepository expenseClaimRepository;
    private final EmployeeLoanRepository loanRepository;
    private final GoalRepository goalRepository;

    public ReportController(EmployeeRepository employeeRepository, HeadcountPlanRepository headcountPlanRepository,
                            LeaveRequestRepository leaveRequestRepository, ExpenseClaimRepository expenseClaimRepository,
                            EmployeeLoanRepository loanRepository, GoalRepository goalRepository) {
        this.employeeRepository = employeeRepository;
        this.headcountPlanRepository = headcountPlanRepository;
        this.leaveRequestRepository = leaveRequestRepository;
        this.expenseClaimRepository = expenseClaimRepository;
        this.loanRepository = loanRepository;
        this.goalRepository = goalRepository;
    }

    @GetMapping("/analytics/summary")
    public Map<String, Object> summary() {
        List<Employee> employees = employeeRepository.findAll();
        List<Employee> active = employees.stream().filter(Employee::isActive).collect(Collectors.toList());

        Map<String, Long> headcountByDepartment = active.stream()
                .filter(e -> e.getDepartment() != null && e.getDepartment().getDepartmentId() != null)
                .collect(Collectors.groupingBy(e -> e.getDepartment().getDepartmentId(), Collectors.counting()));

        BigDecimal totalSalary = active.stream()
                .map(e -> BigDecimal.valueOf(e.getSalary()))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal avgSalary = active.isEmpty() ? BigDecimal.ZERO
                : totalSalary.divide(BigDecimal.valueOf(active.size()), 2, RoundingMode.HALF_UP);

        Map<String, Object> result = new LinkedHashMap<String, Object>();
        result.put("totalEmployees", employees.size());
        result.put("activeEmployees", active.size());
        result.put("inactiveEmployees", employees.size() - active.size());
        result.put("headcountByDepartment", headcountByDepartment);
        result.put("budgetedHeadcount", headcountPlanRepository.findAll().stream()
                .collect(Collectors.groupingBy(HeadcountPlan::getDepartmentId,
                        Collectors.summingInt(HeadcountPlan::getBudgetedHeadcount))));
        result.put("averageSalary", avgSalary);
        result.put("estimatedMonthlyPayroll", totalSalary.divide(BigDecimal.valueOf(12), 2, RoundingMode.HALF_UP));
        result.put("pendingLeaveRequests", leaveRequestRepository.findAll().stream()
                .filter(r -> r.getStatus() == LeaveRequest.Status.PENDING).count());
        result.put("pendingExpenseClaims", expenseClaimRepository.findAll().stream()
                .filter(c -> c.getStatus() == ExpenseClaim.Status.PENDING).count());
        result.put("outstandingLoanPrincipal", loanRepository.findAll().stream()
                .filter(l -> l.getStatus() == EmployeeLoan.Status.ACTIVE)
                .map(l -> (l.getPrincipal() == null ? BigDecimal.ZERO : l.getPrincipal())
                        .subtract(l.getRepaidAmount() == null ? BigDecimal.ZERO : l.getRepaidAmount()))
                .reduce(BigDecimal.ZERO, BigDecimal::add));
        result.put("goalsInProgress", goalRepository.findAll().stream()
                .filter(g -> g.getStatus() == Goal.Status.IN_PROGRESS).count());
        return result;
    }

    @GetMapping(value = "/employees/export.csv", produces = "text/csv")
    public String exportEmployees() {
        StringBuilder csv = new StringBuilder("employeeId,firstName,lastName,jobTitle,department,salary,active,hireDate\n");
        for (Employee e : employeeRepository.findAll()) {
            csv.append(csv(e.getEmployeeId())).append(',')
                    .append(csv(e.getFirstName())).append(',')
                    .append(csv(e.getLastName())).append(',')
                    .append(csv(e.getJobTitle())).append(',')
                    .append(csv(e.getDepartment() == null ? "" : e.getDepartment().getDepartmentId())).append(',')
                    .append(e.getSalary()).append(',')
                    .append(e.isActive()).append(',')
                    .append(csv(e.getHireDate() == null ? "" : e.getHireDate().toString())).append('\n');
        }
        return csv.toString();
    }

    private static String csv(String value) {
        if (value == null) return "";
        return value.contains(",") || value.contains("\"") ? "\"" + value.replace("\"", "\"\"") + "\"" : value;
    }
}
